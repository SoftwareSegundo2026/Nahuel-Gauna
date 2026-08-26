from django.test import TestCase
from django.shortcuts import render
from .models import Articulo

def lista(request):
    articulos = Articulo.objects.all()
    return render(request,
        'blog/lista.html',
        {'articulos': articulos})