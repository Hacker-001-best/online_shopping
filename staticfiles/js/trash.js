document.addEventListener('DOMContentLoaded', function () {
    const SendUrl= window.location.origin+'/cart_function/';



    function  get_id(element){
        const product_id = element.getAttribute('data-id');
        const action = element.getAttribute('data-action');
        if (product_id) {
            sendToserver(SendUrl, product_id, action);
        } else {
            console.error('Ошибка: product_id отсутствует или пуст у элемента!', event.target);
        }
    }
    function sendToserver(url,product_id,action){
        const csrfToken = getCookie('csrftoken');  // Получаем CSRF токен
        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,
            },
            body: JSON.stringify({ product_id: product_id, action: action }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {

                    updateCartDisplay(data.cart_items, data.total_price,data.total_items);
                }
            })
            .catch(error => {
                console.error('Ошибка: ', error);
            });
    }
    function updateCartDisplay(cartItems, totalPrice, totalItems) {

        const cartItemsContainer = document.querySelector('.cart-items');
        cartItemsContainer.innerHTML = '';
        cartItems.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');

            itemElement.innerHTML = `
                    <img src="${item.product.photo}" alt="${item.product.name}" class="product-image">
                    <div class="product-details">
                        <h3>${item.product.name}</h3>
                        <p>Bahasy: ${item.product.price} TMT</p>
                        <div class="quantity-controls">
                            <h2>Sany:</h2>
                            <button class="quantity-btn"  data-id="${item.product.id}" data-action="minus" >-</button>
                            <input type="number" class="inputstyle" data-id="${item.product.id}"  value="${item.quantity}">
                            <button class="quantity-btn" data-id="${item.product.id}" data-action="plus">+</button>
                        </div>

                    </div>

                    <div class="product-total">
                        <p>Jemi: ${item.item_total} TMT</p>
                        <a  class="remove-btn" data-id="${item.product.id}" data-action="remove">
                            <i class="fas fa-trash" data-i></i> Pozmak
                        </a>
                    </div>
        `;
            cartItemsContainer.appendChild(itemElement);
        });
        const TotalItems=document.querySelector('.cart-summary');
        TotalItems.innerHTML='';
        TotalItems.innerHTML=`
                <h2>Maglumat</h2>
                <p>Ähli önümleriň sany: ${totalItems}</p>
                <p>Ähli önümleriň bahasy: ${totalPrice} TMT</p>
                <a  class="clear-cart-btn">Sebedi Arassalamak</a>
                <a href="{% url 'checkout' %}" class="clear-cart-btn">Tassyklamak</a>
        `;


        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.onclick = () => {
                get_id(button);
            };
        });

        document.querySelectorAll('.remove-btn').forEach(a => {
            a.onclick = () => {
                get_id(a);
            };
        });

        document.querySelectorAll('.inputstyle').forEach(input => {
            input.addEventListener('keydown',(event) =>{
                if       (event.keyCode ===13 ){
                    input.blur();
                }
            });
            input.addEventListener('blur',() =>{
                sendToserver(SendUrl,input.getAttribute('data-id'),input.value)
            });
        });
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

    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.onclick = () => {
            get_id(button);
        };
    });

    document.querySelectorAll('.remove-btn').forEach(a => {
        a.onclick = () => {
            get_id(a);
        };
    });

    document.querySelector('.clear-cart-btn').onclick = () =>{
        sendToserver(SendUrl,'1','all_remove');
    }

    document.querySelectorAll('.inputstyle').forEach(input => {
        input.addEventListener('keydown',(event) =>{
            if       (event.keyCode ===13 ){
                input.blur();
            }
        });
        input.addEventListener('blur',() =>{
            sendToserver(SendUrl,input.getAttribute('data-id'),input.value)
        });
    });


});