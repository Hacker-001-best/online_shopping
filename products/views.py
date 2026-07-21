from datetime import timedelta

from django.core.paginator import Paginator
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login
from django.contrib import messages,auth
from django.contrib.auth.decorators import login_required
from django.core.mail import send_mail
import random
import string
from django.urls import reverse
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.models import User
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.http import JsonResponse
import json

from .modem import ATModem
from .serializers import *
from django.db.models import Q

# Create your views here.
def menu(request):
    ceilprod=Product.objects.filter(skidka=True)
    recomend=Product.objects.filter(recomend=True)
    category=Category.objects.all()
    product=Product.objects.all()
    concurs=Concurs.objects.filter(add=False)
    add=Concurs.objects.filter(add=True)
    cart = request.session.get('cart', {})
    cart_items = []
    total_price = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        item_total = product.price * quantity
        total_price += item_total
        cart_items.append({
            'product': product,
            'quantity': quantity,
            'item_total': item_total,
            'price': product.price,
        })
    return render(request ,'index.html' ,{'products' : product,'recomend':recomend,'ceilprod':ceilprod,'category':category,'concurs':concurs,'add':add,'cart_items':cart_items,'total_price':total_price})

def generate_confirmation_code():
    return ''.join(random.choices(string.digits, k=6))

def login_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('menu')
        else:
            messages.error(request, 'Ползователь не найден')
            return redirect('login_view')


    return render(request, 'login.html')

def login_and_register(request):
    if request.method == 'POST':
        if 'register' in request.POST:
            # Получаем данные из формы регистрации
            first_name = request.POST.get('first_name')
            last_name = request.POST.get('last_name')
            username = request.POST.get('username')
            email = request.POST.get('email')
            password1 = request.POST.get('password1')
            password2 = request.POST.get('password2')

            # Проверки на пустые поля
            if not username or not password1 or not password2 or not email or not first_name or not last_name:
                messages.error(request, 'All fields must be filled out.')
                return redirect('login_view')

            # Проверка на совпадение паролей
            if password1 != password2:
                messages.error(request, 'Passwords do not match.')
                return redirect('login_view')

            if User.objects.filter(username=username,email=email).exists():
                messages.error(request, 'Username already exists. Please choose another one.')
                return redirect('login_view')

            # Создание пользователя

            request.session['username'] = username  # Сохраняем имя пользователя в сессии
            request.session['password'] = password1
            request.session['email'] = email
            request.session['first_name'] = first_name
            request.session['last_name'] = last_name

            # Генерация кода подтверждения
            confirmation_code = generate_confirmation_code()  # Функция для генерации кода

            # Сохраняем код и email в сессии
            request.session['confirmation_code'] = confirmation_code


            # Отправка email с кодом подтверждения
            subject = 'Activate your account'
            message = f'Your confirmation code is: {confirmation_code}'
            send_mail(subject, message, 'Online shopping', [email])

            messages.success(request, 'Please check your email for the confirmation code.')
            return render(request,'verify_page.html',{'email':email})  # Перенаправляем на страницу ввода кода

    return render(request, 'login.html')

@login_required
def logout(request):
    auth.logout(request)
    return redirect('menu')





def forgot_password(request):
    if request.method == 'POST':
        first_name = request.POST.get('first_name')
        last_name = request.POST.get('last_name')
        username = request.POST.get('username')
        email = request.POST.get('email')

        try:
            user = User.objects.get(first_name=first_name,last_name=last_name,username=username,email=email)
        except User.DoesNotExist:
            messages.error(request, 'Пользователь с таким именем не найден.')
            return redirect('forget_page')

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))

        # Создание ссылки для сброса пароля
        reset_link = request.build_absolute_uri(
            reverse('password_reset', kwargs={'uidb64': uid, 'token': token})
        )


        subject = 'Сброс пароля для вашего аккаунта'
        message = f'Привет, {user.first_name}!\n\nПерейдите по ссылке, чтобы сбросить пароль: {reset_link}'

        send_mail(subject, message, 'Online shopping', [email])
        messages.success(request, 'Ссылка для сброса пароля отправлена на ваш email.')
        return redirect('login_view')

    return render(request, 'forget_password.html')


def reset_password(request, uidb64, token):
    try:
        # Декодируем uidb64 и получаем пользователя
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        user = None

    if user is not None and default_token_generator.check_token(user, token):
        if request.method == 'POST':
            new_password1 = request.POST.get('new_password1')
            new_password2 = request.POST.get('new_password2')

            if new_password1 == new_password2:
                user.set_password(new_password1)
                user.save()
                messages.success(request, 'Your password has been reset successfully!')
                return redirect('login_view')
            else:
                messages.error(request, 'Passwords do not match!')
                return redirect('password_reset', uidb64=uidb64, token=token)

        return render(request, 'password_reset.html', {'uidb64': uidb64, 'token': token})
    else:
        messages.error(request, 'The reset link is invalid or expired!')
        return redirect('login_view')



def cart_view(request):
    cart = request.session.get('cart', {})
    cart_items = []
    total_price = 0
    total_items = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        item_total = product.price * quantity
        total_items +=quantity
        total_price += item_total
        cart_items.append({
            'product': product,
            'quantity': quantity,
            'item_total': item_total,

        })

    context = {
        'cart_items': cart_items,
        'total_price': total_price,
        'total_items': total_items,
    }
    return render(request, 'trash.html',context)



def add_to_cart(request):
    print('yes')
    if request.method == 'POST':

        data = json.loads(request.body)
        product_id = data.get('product_id')
        quantity_v = int(data.get('quantity_v'))
        size = data.get('size')
        if size:
            size_id = Size.objects.get(name=size)
        else:
            size_id = None
        print(quantity_v,product_id)
        product = get_object_or_404(Product, id=product_id)
        cart = request.session.get('cart', {})
        if (str(product.id) in cart)and():
            cart[str(product.id)] += quantity_v
        else:
            cart[str(product.id)] = quantity_v
        request.session['cart'] = cart
        cart_items = []
        total_price = 0
        for product_id, quantity in cart.items():
            product = get_object_or_404(Product, id=product_id)
            item_total = product.price * quantity
            total_price += item_total
            product_data = ProductSerializer(product).data
            cart_items.append({
                'product': product_data,
                'quantity': quantity,
                'item_total': item_total,
                'price': product.price,
                'size': size_id,
            })

        return JsonResponse({
            'success': True,
            'cart_items': cart_items,
            'total_price': total_price,

        })
    return JsonResponse({'success': False}, status=400)

def cartfunctions(request):
    cart = request.session.get('cart', {})
    data = json.loads(request.body)
    product_id = data.get('product_id')
    action = data.get('action')
    if action.isdigit() :
        if int(action)!=0:
            cart[product_id] = int(action)
    elif action == 'minus':
        if cart.get(product_id, 0) > 1:
            cart[product_id] -= 1
    elif action == 'plus':
        cart[product_id] = cart.get(product_id, 0) + 1
    elif action == 'remove':
        del cart[product_id]
    elif action == 'all_remove':
        cart = {}
    request.session['cart'] = cart
    cart_items = []
    total_price = 0
    total_items = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        item_total = product.price * quantity
        total_items +=quantity
        total_price += item_total
        product_data= InfoProductSerializer(product).data
        cart_items.append({
            'product': product_data,
            'quantity': quantity,
            'item_total': item_total,
        })

    return JsonResponse ( {
        'success': True,
        'cart_items': cart_items,
        'total_price': total_price,
        'total_items': total_items,
    })

def category(request,category_id):
    products=Product.objects.filter(categorys_id=category_id)
    category=Category.objects.all()
    name=Category.objects.get(id=category_id)
    cart = request.session.get('cart', {})
    cart_items = []
    total_price = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        item_total = product.price * quantity
        total_price += item_total
        cart_items.append({
            'product': product,
            'quantity': quantity,
            'item_total': item_total,
        })
    return render(request,'category.html',{'category':category,'products':products,'name':name,'cart_items':cart_items,'total_price':total_price})

def concurs(request,concurs_id):
    product=Concurs.objects.get(id=concurs_id)
    category=Category.objects.all()
    return render(request,'concurs.html',{'product':product,'category':category})


from .models import Order, OrderItem

def checkout(request):
    if request.method == 'POST':
        form = request.POST
        request.session['form'] = dict(form)

    PhoneNumber = request.session.get('form').get('phone')
    verification_code = generate_confirmation_code()
    request.session['verification_code'] = verification_code
    # with ATModem("/dev/ttyUSB0") as modem:
    #     modem.send_sms(PhoneNumber, f"Your code: {verification_code}")
    return render(request, 'verify_page.html', {'verification_code':verification_code})



def verify_page(request):
    cart = request.session.get('cart', {})
    if request.method == 'POST':
        input_code = ''.join([
            request.POST.get('digit1', ''),
            request.POST.get('digit2', ''),
            request.POST.get('digit3', ''),
            request.POST.get('digit4', ''),
            request.POST.get('digit5', ''),
            request.POST.get('digit6', ''),
        ])
        form=request.session.get('form')
        verification_code = request.session.get('verification_code')
        if str(verification_code) == input_code:
            order = Order.objects.create(
                status='processing',
                customer_name=form.get('name'),
                customer_surname=form.get('surname'),
                customer_phone=form.get('number'),
                shipping_address=form.get('adress'),
                total_price=calculate_total_price(cart)
            )
            for product_id, item in cart.items():
                OrderItem.objects.create(
                    order=order,
                    product_id=product_id,
                    quantity=item,
                )
            request.session.pop('cart', None)
            request.session.pop('checkout_form_data', None)
            request.session.pop('verification_code', None)

            messages.success(request, 'Your account has been activated!')
            return redirect('menu')
        else:
            messages.error(request, 'Invalid confirmation code.')
            return redirect('verify_page')
    return render(request,'verify_page.html')


def calculate_total_price(cart):
    total = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        total += product.price * quantity
    return total

def getproductinfo(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        product_id = data.get('product_id')
        product = get_object_or_404(Product, id=product_id)
        productinfo= InfoProductSerializer(product).data
        return JsonResponse({
            'success': True,
            'productinfo':productinfo,
        })
    return JsonResponse({'success': False}, status=400)


def search(request):
    search_text = request.GET.get('search_text')
    category = Category.objects.all()
    products = Product.objects.filter(name__icontains=search_text)
    cart = request.session.get('cart', {})
    cart_items = []
    total_price = 0
    for product_id, quantity in cart.items():
        product = get_object_or_404(Product, id=product_id)
        item_total = product.price * quantity
        total_price += item_total
        cart_items.append({
            'product': product,
            'quantity': quantity,
            'item_total': item_total,
        })
    return render(request,'search_page.html',{'products':products,'category':category,'cart_items':cart_items,'total_price':total_price})



def adminpanel(request):
    return render(request,'adminpanel.html')

@api_view(['GET'])
def adminarguments(request):
    products=Product.objects.all()
    productsserializer = AdminProductSerializer(products,many=True).data
    return JsonResponse({
        'success': True,
        'products':productsserializer,
    })


def categories(request):
    categories=Category.objects.all()
    categories_serializer = CategorySerializer(categories,many=True).data
    return JsonResponse({
        'success': True,
        'categories':categories_serializer,
    })

@api_view(['POST'])
def add_product_admin(request):
    if request.method == 'POST':
        name = request.POST.get('name')
        description = request.POST.get('description')
        price = request.POST.get('price')
        category_id = request.POST.get('categorys')
        photo_file = request.FILES.get('photo')
        recomendation = 'recomendation' in request.POST
        skidka = 'skidka' in request.POST
        try:
            category = Category.objects.get(id=category_id)
            product = Product.objects.create(
                name=name,
                context=description,
                price=price,
                categorys=category,
                photo=photo_file,
                recomend=recomendation,
                skidka=skidka,
                timestamp=timezone.now(),
            )
            return JsonResponse({'success': True, 'message': 'Товар добавлен'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    return JsonResponse({'success': False, 'message': 'Неверный метод'}, status=status.HTTP_405_METHOD_NOT_ALLOWED)

@api_view(['POST'])
def get_info_for_admin(request):
    if request.method == 'POST':
        product_id =request.data.get('product_id')
        product = get_object_or_404(Product, id=product_id)
        productinfo = AdminProductSerializer(product).data
        return JsonResponse({
            'success': True,
            'productinfo': productinfo,
        })
    return JsonResponse({'success': False}, status=400)

def edit_product(request):
    if request.method == 'POST':
        product_id = request.POST.get('product_id')
        categorys = request.POST.get('categorys')
        category = Category.objects.get(category=categorys)
        product = get_object_or_404(Product, id=product_id)
        product.name = request.POST.get('name')
        product.context = request.POST.get('description')
        product.price = request.POST.get('price')
        product.category = category.id
        photo = request.FILES.get('photo')
        product.recomend = 'recomendation' in request.POST
        product.skidka = 'skidka' in request.POST
        if photo:
            product.photo=photo
        product.save()
        return JsonResponse({'success': True,})
    return JsonResponse({'success': False}, status=400)


@api_view(['POST'])
def delete_product(request):
    if request.method == 'POST':
        product_id =request.data.get('product_id')
        product = get_object_or_404(Product, id=product_id)
        product.delete()
        return JsonResponse({'success': True})
    return JsonResponse({'success': False}, status=400)

@api_view(['POST'])
def search_admin(request):
    if request.method == 'POST':
        search_text = request.data.get('search_text')
        print(search_text)
        products = Product.objects.filter(name__icontains=search_text)
        productsserializer = AdminProductSerializer(products,many=True).data
        return JsonResponse({
            'success': True,
            'products': productsserializer,
        })
    return JsonResponse({'success': False}, status=400)


def order_list_api(request):
    # Получаем параметры запроса
    status_filter = request.GET.get('status', 'all')
    date_filter = request.GET.get('date_filter', 'all')
    search_query = request.GET.get('search', '')
    page = int(request.GET.get('page', 1))
    per_page = int(request.GET.get('per_page', 10))

    # Фильтрация заказов
    orders = Order.objects.all()

    # Фильтр по статусу
    if status_filter != 'all':
        orders = orders.filter(status=status_filter)

    # Фильтр по дате (пример: today, week, month)
    if date_filter != 'all':
        today = timezone.now().date()
        if date_filter == 'today':
            orders = orders.filter(created_at__date=today)
        elif date_filter == 'week':
            start_of_week = today - timedelta(days=today.weekday())
            orders = orders.filter(created_at__date__gte=start_of_week)
        elif date_filter == 'month':
            orders = orders.filter(created_at__month=today.month, created_at__year=today.year)

    # Поиск по ID, имени клиента или email
    if search_query:
        orders = orders.filter(
            Q(id__icontains=search_query) |
            Q(customer_name__icontains=search_query) |
            Q(customer_email__icontains=search_query)
        )

    # Пагинация
    paginator = Paginator(orders, per_page)
    page_obj = paginator.get_page(page)

    # Форматирование данных для JSON
    # orders_data = [{
    #     'id': order.id,
    #     'created_at': order.created_at,
    #     'customer_name': order.customer_name,
    #     'total_amount': float(order.total_amount),
    #     'status': order.status,
    # } for order in page_obj.object_list]

    # # Статистика по заказам
    # summary = {
    #     'total_orders': Order.objects.count(),
    #     'processing': Order.objects.filter(status='processing').count(),
    #     'completed': Order.objects.filter(status='delivered').count(),
    #     'cancelled': Order.objects.filter(status='cancelled').count(),
    # }

    # return JsonResponse({
    #     'success': True,
    #     'results': orders_data,
    #     'count': paginator.count,
    #     'summary': summary,
    # })


# def order_detail_api(request, order_id):
#     order = get_object_or_404(Order, id=order_id)
#
#     order_data = {
#         'id': order.id,
#         'created_at': order.created_at,
#         'customer_name': order.customer_name,
#         'customer_phone': order.customer_phone,
#         'customer_email': order.customer_email,
#         'shipping_address': order.shipping_address,
#         'total_amount': float(order.total_amount),
#         'status': order.status,
#         'payment_method': order.get_payment_method_display(),
#         'shipping_method': order.get_shipping_method_display(),
#         'notes': order.notes,
#         'items': [{
#             'name': item.product.name,
#             'sku': item.product.sku,
#             'price': float(item.price),
#             'quantity': item.quantity,
#             'image': item.product.image.url if item.product.image else None,
#         } for item in order.items.all()],
#     }
#
#     return JsonResponse({
#         'success': True,
#         'order': order_data,
#     })
#
# @csrf_exempt  # Если не используется CSRF-токен в API (лучше использовать!)
# @require_POST
# def update_order_status(request, order_id):
#     try:
#         data = json.loads(request.body)
#         new_status = data.get('status')
#
#         order = Order.objects.get(id=order_id)
#         order.status = new_status
#         order.save()
#
#         return JsonResponse({'success': True})
#     except Exception as e:
#         return JsonResponse({'success': False, 'error': str(e)}, status=400)
#
#
# @csrf_exempt
# @require_POST
# def save_order_note(request, order_id):
#     try:
#         data = json.loads(request.body)
#         note = data.get('notes')
#
#         order = Order.objects.get(id=order_id)
#         order.notes = note
#         order.save()
#
#         return JsonResponse({'success': True})
#     except Exception as e:
#         return JsonResponse({'success': False, 'error': str(e)}, status=400)
#
#
# def export_orders(request):
#     response = HttpResponse(content_type='text/csv')
#     response['Content-Disposition'] = 'attachment; filename="orders.csv"'
#
#     writer = csv.writer(response)
#     writer.writerow(['ID', 'Дата', 'Клиент', 'Сумма', 'Статус'])
#
#     orders = Order.objects.all()
#
#     # Фильтры (аналогично order_list_api)
#     status_filter = request.GET.get('status', 'all')
#     if status_filter != 'all':
#         orders = orders.filter(status=status_filter)
#
#     for order in orders:
#         writer.writerow([
#             order.id,
#             order.created_at.strftime('%Y-%m-%d'),
#             order.customer_name,
#             order.total_amount,
#             order.get_status_display(),
#         ])
#
#     return response





