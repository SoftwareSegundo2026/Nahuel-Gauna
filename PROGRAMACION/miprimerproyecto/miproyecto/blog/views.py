from django.shortcuts import render
from .models import Articulo
from tareas.models import Tarea

def lista(request):
    articulos = Articulo.objects.all()
    tareas = Tarea.objects.filter(deleted_at__isnull=True)
    return render(request, 'blog/lista.html', {'articulos': articulos, 'tareas': tareas})
