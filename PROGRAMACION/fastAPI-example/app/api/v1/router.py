from typing import Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

api_router = APIRouter()


@api_router.get("/albums", tags=["albums"], summary="Temporal: listar albums con SQL directo")
async def albums_temp(
	artist_id: Optional[int] = Query(default=None),
	limit: int = Query(default=500, ge=1, le=500),
	offset: int = Query(default=0, ge=0),
	db: AsyncSession = Depends(get_db),
):
	if artist_id is None:
		sql = text(
			"""
			SELECT al.AlbumId, al.Title, al.ArtistId, ar.Name AS ArtistName
			FROM Album al
			LEFT JOIN Artist ar ON ar.ArtistId = al.ArtistId
				ORDER BY al.AlbumId ASC
			LIMIT :limit
			OFFSET :offset
			"""
		)
		result = await db.execute(sql, {"limit": limit, "offset": offset})
	else:
		sql = text(
			"""
			SELECT al.AlbumId, al.Title, al.ArtistId, ar.Name AS ArtistName
			FROM Album al
			LEFT JOIN Artist ar ON ar.ArtistId = al.ArtistId
			WHERE al.ArtistId = :artist_id
				ORDER BY al.AlbumId ASC
			LIMIT :limit
			OFFSET :offset
			"""
		)
		result = await db.execute(sql, {"artist_id": artist_id, "limit": limit, "offset": offset})

	rows = [dict(row) for row in result.mappings().all()]
	headers = ["AlbumId", "Title", "ArtistId", "ArtistName"]
	widths = {
		"AlbumId": len("AlbumId"),
		"Title": len("Title"),
		"ArtistId": len("ArtistId"),
		"ArtistName": len("ArtistName"),
	}
	for row in rows:
		widths["AlbumId"] = max(widths["AlbumId"], len(str(row.get("AlbumId", ""))))
		widths["Title"] = max(widths["Title"], len(str(row.get("Title") or "")))
		widths["ArtistId"] = max(widths["ArtistId"], len(str(row.get("ArtistId", ""))))
		widths["ArtistName"] = max(widths["ArtistName"], len(str(row.get("ArtistName") or "")))

	def format_row(data: dict) -> str:
		return " | ".join([
			str(data.get("AlbumId", "")).ljust(widths["AlbumId"]),
			str(data.get("Title") or "").ljust(widths["Title"]),
			str(data.get("ArtistId", "")).ljust(widths["ArtistId"]),
			str(data.get("ArtistName") or "").ljust(widths["ArtistName"]),
		])

	header_row = " | ".join(h.ljust(widths[h]) for h in headers)
	separator = "-+-".join("-" * widths[h] for h in headers)
	lines = [header_row, separator]
	for row in rows:
		lines.append(format_row(row))
	return Response(content="\n".join(lines), media_type="text/plain; charset=utf-8")