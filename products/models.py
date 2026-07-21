from django.db import models

# Create your models here.
class Product(models.Model):
    name=models.CharField(max_length=100)
    context=models.TextField(max_length=500)
    price=models.IntegerField(default=0)
    photo=models.ImageField(upload_to='photos/%Y/%m/%d/',default='default/defaultz.png')
    creattime=models.DateTimeField(auto_now_add=True)
    timestamp=models.DateTimeField(auto_now=True)
    skidka=models.BooleanField(default=False)
    recomend=models.BooleanField(default=False)
    categorys=models.ForeignKey('Category',on_delete=models.PROTECT)
    is_fruit=models.BooleanField(default=False)
    size=models.ManyToManyField('Size',related_name='products',blank=True)


class Size(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name
class Category (models.Model):
    category=models.CharField(max_length=100)
    photo=models.ImageField(upload_to='photos/%Y/%m/%d/',default='default/default.png')


    def __str__(self):
        return self.category

class Concurs (models.Model):
    photo = models.ImageField(upload_to='concurs/%Y/%m/%d/', default='default/default.png')
    name= models.CharField(max_length=100)
    context=models.TextField(max_length=500)
    creattime=models.DateTimeField(auto_now_add=True)
    add=models.BooleanField(default=False)
    numbers=models.TextField(max_length=500)


class Order(models.Model):
    STATUS_CHOICES = [
        ('processing', 'В обработке'),
        ('completed', 'Завершен'),
        ('cancelled', 'Отменен'),
    ]

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='processing'
    )

    customer_name = models.CharField(max_length=100)
    customer_surname = models.CharField(max_length=100)
    customer_phone = models.CharField(max_length=20)
    shipping_address = models.TextField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Заказ №{self.id} ({self.customer_name})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    size = models.ForeignKey(Size, on_delete=models.PROTECT,null=True)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.product.name} x{self.quantity}"


