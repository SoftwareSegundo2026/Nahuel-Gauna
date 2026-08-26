from django.urls import path
from . import views

urlpatterns = [
    path('', views.getPosts, name='getPosts'),
    path('blog/crear/', views.createPost, name='createPost'),
    path('blog/editar/<int:post_id>/', views.editPost, name='editPost'),
    path('blog/borrar/<int:post_id>/', views.deletePost, name='deletePost'),
]