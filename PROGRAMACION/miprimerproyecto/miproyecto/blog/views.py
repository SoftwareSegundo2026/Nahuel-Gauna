from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.shortcuts import render, redirect, get_object_or_404
from .models import Articulo
from .forms import ArticuloForm


def getPosts(request):
    articulos = Articulo.objects.all()
    return render(request, 'blog/lista.html', {'articulos': articulos})


@login_required
def createPost(request):
    if request.method == 'POST':
        form = ArticuloForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Post creado correctamente.')
            return redirect('getPosts')
    else:
        form = ArticuloForm()
    return render(request, 'blog/crear.html', {'form': form})


@login_required
def editPost(request, post_id):
    articulo = get_object_or_404(Articulo, pk=post_id)
    if request.method == 'POST':
        form = ArticuloForm(request.POST, instance=articulo)
        if form.is_valid():
            form.save()
            return redirect('getPosts')
    else:
        form = ArticuloForm(instance=articulo)
    return render(request, 'blog/editar.html', {'form': form, 'articulo': articulo})


@login_required
def deletePost(request, post_id):
    articulo = get_object_or_404(Articulo, pk=post_id)
    if request.method == 'POST':
        articulo.delete()
        messages.success(request, 'Post eliminado.')
        return redirect('getPosts')
    return render(request, 'blog/lista.html', {'articulos': Articulo.objects.all()})
