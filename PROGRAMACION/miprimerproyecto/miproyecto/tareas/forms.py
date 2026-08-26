from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from .models import Tarea


class TareaForm(forms.ModelForm):
    class Meta:
        model = Tarea
        fields = ['name', 'description', 'date']
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200',
            }),
            'description': forms.Textarea(attrs={
                'class': 'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200',
                'rows': 4,
            }),
            'date': forms.DateTimeInput(attrs={
                'class': 'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200',
                'type': 'datetime-local',
            }),
        }


class RegistroForm(UserCreationForm):
    email = forms.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs.update({
                'class': (
                    'w-full rounded-2xl border '
                    'border-slate-200 bg-slate-50 px-4 '
                    'py-3 text-slate-900 outline-none '
                    'transition focus:border-slate-400 '
                    'focus:ring-2 focus:ring-slate-200'
                )
            })
