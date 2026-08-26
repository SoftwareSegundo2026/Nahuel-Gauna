from django.shortcuts import render
from .models import Tarea

def lista(request):
    tareas = Tarea.objects.filter(deleted_at__isnull=True)
    return render(request, 'tareas/lista.html', {'tareas': tareas})
