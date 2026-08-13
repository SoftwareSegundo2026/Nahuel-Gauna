from django.contrib import admin
from .models import Tarea

@admin.register(Tarea)
class TareaAdmin(admin.ModelAdmin):
    list_display = ('name', 'date', 'deleted_at')
    list_filter = ('deleted_at',)
    search_fields = ('name', 'description')
