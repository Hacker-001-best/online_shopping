document.addEventListener('DOMContentLoaded', function () {
    const addToInfoUrl = window.location.origin+'/get-product-info/';
    const addToCartUrl = window.location.origin + '/add-to-cart/';
    let over = document.querySelector('.overlay');
    let infocart = document.querySelector('.popup');
    let searchForm = document.querySelector('.search-form');
    let shoppingCart = document.querySelector('.shopping-cart');


    document.querySelectorAll('.infocart-btn').forEach(div => {
        div.onclick = () => {
            const productId = div.dataset.id;
            shoppingCart.classList.remove('active');
            searchForm.classList.remove('active');
            over.style.display = "block";
            sendToServer2(addToInfoUrl, productId);
        };
    });





    function Getproductinfo(getinfo) {
        infocart.classList.add('show');
        let unit='Sany:';
        if (getinfo.is_fruit){
            unit='Agramy(kg):';
        }
        let sizesHTML = '';
         if ( getinfo.sizes.length > 0) {
        let sizeButtons = '';
        for (let i = 0; i < getinfo.sizes.length; i++) {
            sizeButtons += `<button class="size-btn">${getinfo.sizes[i]}</button>`;
        }

        sizesHTML = `
            <div class="product-sizes">
                <p>Ölçegi:</p>
                <div class="size-options">
                    ${sizeButtons}
                </div>
            </div>
        `;
    }
        infocart.innerHTML = `
                <div class="popup-content">
                    <span class="close-btn" id="close">&times;</span>
                    <img id="popup-image" src="${getinfo.photo}" alt="Önüm şekili">
                    <h1> ${getinfo.name} </h1>
                    <div id="popup-description" class="context_product">${getinfo.context}</div>
                    <p><strong>Bahasy: ${getinfo.price} TMT</strong></p>
                    ${sizesHTML}
                    <div class="quantity-controls">
                        <h2>${unit}</h2>
                        <button class="quantity-btn" id="menu-minus" >-</button>
                        <input type="number" id="quantity-input" value="1">
                        <button class="quantity-btn" id="menu-plus" >+</button>
                    </div>
                    <button  class="add-to"  id="add-cart-info" >Sebede goş</button>
                </div>
            `;
        const quantityInput = document.querySelector('#quantity-input');



        document.querySelector('#close').onclick = () =>{
            over.style.display = "none";
            infocart.classList.add('hide');
            setTimeout(() => {
                infocart.classList.remove('show');
                infocart.classList.remove('hide');
            }, 300);
        }

        document.querySelector('#add-cart-info').onclick = () =>{

            over.style.display = "none";
            infocart.classList.add('hide');
            setTimeout(() => {
                infocart.classList.remove('show');
                infocart.classList.remove('hide');
            }, 300);
            const productId = getinfo.id;
            const quantity_p = quantityInput.value;
            sendToServer1(addToCartUrl, productId, quantity_p);
        }
        const input=document.querySelector('#quantity-input');

        input.addEventListener('keydown',(event) =>{
            if (event.keyCode ===13 ){
                input.blur();
            }
        });

        input.addEventListener('blur',() =>{
            if (input.value === '') {
                input.value='1';
            }
        });

        document.querySelector('#menu-minus').onclick = () => {
            if (quantityInput.value > 1) {
                quantityInput.value--;
            }
        }

        document.querySelector('#menu-plus').onclick = () => {
            if (quantityInput.value < 100) {
                quantityInput.value++;
            }
        }

    }



    document.addEventListener('click', function (event) {
        if (event.target.classList.contains('add-to-cart')) {
            const productId = event.target.getAttribute('data-id');
            const quantity_p = event.target.getAttribute('data-quantity');
            sendToServer1(addToCartUrl, productId, quantity_p);
        }
    });





    function updateCartDisplay(cartItems, totalPrice) {
        const cartItemsContainer = document.querySelector('.shopping-cart .cart-items-container'); // Выбираем только контейнер для товаров
        const totalPriceElement = document.getElementById('total-price');
        cartItemsContainer.innerHTML = '';
        cartItems.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('box');

            itemElement.innerHTML = `
            <img src="${item.product.photo}" alt="${item.product.name}" >
                <h3>${item.product.name}</h3>
                <span class="items">Sany: ${ item.quantity }<p>___</p> <p>${ item.item_total }</p> <p>TMT</p></span>
            </div>
        `;
            cartItemsContainer.appendChild(itemElement);
        });

        if (totalPriceElement) {
            totalPriceElement.textContent = `Jemi: ${totalPrice}`;
        }
    }

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.startsWith(name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    function showNotification(type, message) {
        const notificationContainer = document.getElementById('notification-container');

        const notification = document.createElement('div');
        notification.className = `new-message-box new-message-box-${type}`;
        notification.innerHTML = `
        <div class="info-tab info-tab-${type}">
            ${type === 'success' ? '✓' : '✕'}
        </div>
        <div class="tip-box tip-box-${type}">
            <p>${message}</p>
        </div>
    `;
        notificationContainer.appendChild(notification);

        // Показываем уведомление
        setTimeout(() => {
            notification.classList.add('show');
        }, 10); //


        setTimeout(() => {
            notification.classList.add('hide');
            setTimeout(() => {
                notification.remove();
            }, 500); //
        }, 3000);
    }




    document.querySelector('#search-btn').onclick = () =>{
        searchForm.classList.toggle('active');
        shoppingCart.classList.remove('active');
    }
    document.querySelector('#cart-btn').onclick = () => {
        shoppingCart.classList.toggle('active');
        searchForm.classList.remove('active');
    }





    function sendToServer1(url, productId,quantity_s) {
        const csrfToken = getCookie('csrftoken');  // Получаем CSRF токен

        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,  // Передаем CSRF токен
            },
            body: JSON.stringify({ product_id: productId, quantity_v: quantity_s }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    updateCartDisplay(data.cart_items, data.total_price);
                    showNotification('success', 'Önüm sebede goşuldy!');
                } else {
                    showNotification('danger', 'Ошибка! Товар не добавлен в корзину.');
                    console.error('Ошибка при добавлении товара');
                }
            })
            .catch(error => {
                console.error('Ошибка: ', error);
            });
    }

    function sendToServer2(url, productId) {
        const csrfToken = getCookie('csrftoken');  // Получаем CSRF токен

        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,  // Передаем CSRF токен
            },
            body: JSON.stringify({ product_id: productId }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    Getproductinfo(data.productinfo);
                } else {
                    console.error('Ошибка при добавлении товара');
                }
            })
            .catch(error => {
                console.error('Ошибка:', error);
            });
    }


});

