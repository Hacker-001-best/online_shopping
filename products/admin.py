from django.contrib import admin
from .models import *
# Register your models here.
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name','context','price','creattime','skidka','recomend','photo','categorys')
    ordering = ['-creattime']
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('category','photo')
class ConcursAdmin(admin.ModelAdmin):
    list_display = ('name','context','creattime','add','photo','numbers')
admin.site.register(Product,ProductAdmin)
admin.site.register(Category,CategoryAdmin)
admin.site.register(Concurs,ConcursAdmin)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(Size)