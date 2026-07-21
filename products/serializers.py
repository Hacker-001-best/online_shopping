from rest_framework import serializers
from .models import *

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'photo']

class InfoProductSerializer(serializers.ModelSerializer):
    size = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='name'
    )
    class Meta:
        model = Product
        fields = '__all__'

class AdminProductSerializer(serializers.ModelSerializer):
    categorys = serializers.StringRelatedField()
    creattime = serializers.DateTimeField(format="%d.%m.%Y %H:%M")
    class Meta:
        model= Product
        fields = '__all__'

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'