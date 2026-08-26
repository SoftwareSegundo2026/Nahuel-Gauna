from django.urls import path
from . import views

urlpatterns = [
    path('', views.lista, name='lista_tareas'),
    path('crear/', views.crear_tarea, name='crear_tarea'),
    path('editar/<int:tarea_id>/', views.editar_tarea, name='editar_tarea'),
    path('eliminar/<int:tarea_id>/', views.eliminar_tarea, name='eliminar_tarea'),
    path('perfil/', views.ver_perfil, name='ver_perfil'),
]
