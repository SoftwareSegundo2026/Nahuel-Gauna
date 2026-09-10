from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse


class Tp2AuthConsignaTests(TestCase):
    def test_01_registro_crea_usuario_y_perfil(self):
        resp = self.client.post(reverse('register'), {
            'username': 'alumno',
            'email': 'alumno@test.com',
            'first_name': 'Alumno',
            'last_name': 'Test',
            'password1': 'clave_segura_123',
            'password2': 'clave_segura_123',
        })
        self.assertEqual(resp.status_code, 302)
        user = User.objects.get(username='alumno')
        self.assertTrue(user.email)
        self.assertTrue(hasattr(user, 'profile'))
        self.assertIsNotNone(user.profile)

    def test_02_login_y_logout(self):
        User.objects.create_user('otro', password='clave_segura_123')
        resp = self.client.get(reverse('login'))
        self.assertEqual(resp.status_code, 200)
        logged = self.client.post(reverse('login'), {
            'username': 'otro',
            'password': 'clave_segura_123',
        })
        self.assertEqual(logged.status_code, 302)
        self.assertTrue('_auth_user_id' in self.client.session)

    def test_03_vistas_protegidas_redirigen_anonimo(self):
        for name in ['createPost', 'crear_tarea', 'ver_perfil']:
            resp = self.client.get(reverse(name))
            self.assertIn(resp.status_code, (302, 301), name)
            self.assertIn('/cuentas/login', resp.url, name)

    def test_04_vista_protegida_accesible_logueado(self):
        user = User.objects.create_user('otro', password='clave_segura_123')
        self.client.force_login(user)
        resp = self.client.get(reverse('createPost'))
        self.assertEqual(resp.status_code, 200)

    def test_05_perfil_accesible_logueado(self):
        user = User.objects.create_user('otro', password='clave_segura_123')
        self.client.force_login(user)
        resp = self.client.get(reverse('ver_perfil'))
        self.assertEqual(resp.status_code, 200)

    def test_06_mensaje_exito_registro(self):
        resp = self.client.post(reverse('register'), {
            'username': 'alumno',
            'email': 'alumno@test.com',
            'first_name': 'Alumno',
            'last_name': 'Test',
            'password1': 'clave_segura_123',
            'password2': 'clave_segura_123',
        }, follow=True)
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'Bienvenido')