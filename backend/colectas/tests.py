from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from backend.colectas.models import Donador, Donador_Categoria, Userio

# Create your tests here.


class BackendSmokeTests(TestCase):
    def test_items_api_returns_saved_records(self):
        Userio.objects.create(name="juan2")
        response = self.client.get("/api/v1/usuarios/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "juan2")

class CategoriaAPITests(APITestCase):
    def setUp(self):
        self.user = Userio.objects.create_user(
            username="testuser",
            password="pass",
        )
        self.url = reverse("categorias")

    def test_unauthenticated_requests_are_rejected(self):
        get_response = self.client.get(self.url)
        post_response = self.client.post(
            self.url,
            {"id": "1"},
            format="json",
        )

        self.assertIn(
            get_response.status_code,
            (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN),
        )
        self.assertIn(
            post_response.status_code,
            (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN),
        )
        self.assertEqual(Donador_Categoria.objects.count(), 0)

    def test_authenticated_post_creates_item(self):
        self.client.force_authenticate(user=self.user)

        payload = {"nombre": "APITest"}
        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Donador_Categoria.objects.count(), 1)
        self.assertEqual(response.data["name"], "New Widget")



