from django.db import models

class Campeon(models.Model):
    nombre = models.CharField(max_length=100)
    rol = models.CharField(max_length=50)  # Mago, Asesino, Tanque, etc.
    region = models.CharField(max_length=100)  # Demacia, Noxus, etc.
    dificultad = models.IntegerField()  # 1 al 10
    descripcion = models.TextField()

    def __str__(self):
        return self.nombre