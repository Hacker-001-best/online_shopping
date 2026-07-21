
from django.contrib import admin
from django.urls import path
from django.urls.conf import include

from products.views import *
from django.conf.urls.static import static
from django.conf import settings
from django.views.generic import TemplateView

urlpatterns = [
                  path('',menu,name='menu'),
                  path('admin/', admin.site.urls, name='admin'),
                  path('login/' , login_view, name='login'),
                  path('logout/' , logout, name='logout'),
                  path('verify_page/' , verify_page, name='verify_page'),
                  path('forgot_password/' , forgot_password,name='forgot_password'),
                  path('reset/<uidb64>/<token>/',reset_password,name='password_reset'),
                  path('forget_password/', TemplateView.as_view(template_name='forget_password.html'),name='forget_password'),
                  path('cart/', cart_view, name='cart_view'),
                  path('add-to-cart/', add_to_cart, name='add_to_cart'),
                  path('cart_function/',cartfunctions, name='cart_funtions'),
                  path('category/<int:category_id>/', category, name='category'),
                  path('concurs/<int:concurs_id>/', concurs, name='concurs'),
                  path('checkout/',TemplateView.as_view(template_name='chekout.html'),name='checkout'),
                  path('get-product-info/',getproductinfo,name='getproduct_info'),
                  path('search/',search,name='search'),
                  path('adminpanel/',adminpanel,name='adminpanel'),
                  path('admin_arguments/',adminarguments,name='admin_arguments'),
                  path('form_inputs/',TemplateView.as_view(template_name='forma.html'),name='form_inputs'),
                  path('categories_all/',categories,name='categories'),
                  path('add_product/',add_product_admin,name='add_product'),
                  path('get_info_for_admin/',get_info_for_admin,name='get_info_for_admin'),
                  path('edit_product/',edit_product,name='edit_product'),
                  path('delete_product/',delete_product,name='delete_product'),
                  path('search_admin/',search_admin,name='search_admin'),
                  path('chekout_view/',checkout,name='chekout_view'),
                  path('api/orders/', order_list_api, name='order_list_api'),
                  # path('api/orders/<int:order_id>/', order_detail_api, name='order_detail_api'),
                  # path('api/orders/<int:order_id>/status/', update_order_status, name='update_order_status'),
                  # path('api/orders/<int:order_id>/notes/', save_order_note, name='save_order_note'),
                  # path('api/orders/export/', export_orders, name='export_orders'),
              ] + static(settings.MEDIA_URL , document_root=settings.MEDIA_ROOT)+ static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)


if settings.DEBUG:
    import debug_toolbar
    urlpatterns = [
                      path('__debug__/', include(debug_toolbar.urls)),
                  ] + urlpatterns
