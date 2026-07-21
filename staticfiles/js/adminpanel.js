document.addEventListener('DOMContentLoaded', function() {
    const confirmmodal=document.querySelector('.confirm-modal');
    let over = document.querySelector('.overlay');

    let serverDataRefreshIntervalId; // Для хранения ID интервала
    function stopServerAutoRefresh() {
        if (serverDataRefreshIntervalId) {
            clearInterval(serverDataRefreshIntervalId);
            serverDataRefreshIntervalId = null; // Обнуляем ID
        }
    }




    const menuItems = document.querySelectorAll('.menu li');
    const sections = document.querySelectorAll('main section');
    const headerTitle = document.querySelector('header h1');

// 2. Функция для переключения раздела
    function switchSection(clickedItem) {
        // Убираем активность у всего
        menuItems.forEach(item => item.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active-section'));

        // Активируем выбранное
        clickedItem.classList.add('active');
        const sectionId = clickedItem.dataset.section + '-section';
        document.getElementById(sectionId)?.classList.add('active-section');

        // Обновляем заголовок
        headerTitle.textContent = clickedItem.textContent;

        // Автообновление только для товаров
        if (sectionId === 'products-section') {
            initializeProductsSection();
        } else if (sectionId === 'orders-section') {
            initializeOrdersSection();
        } else {
            stopServerAutoRefresh();
        }
    }

    menuItems.forEach(item => {
        item.addEventListener('click', () => switchSection(item));
    });


    const defaultItem = document.querySelector('.menu li.active');
    if (defaultItem) {
        switchSection(defaultItem);
    } else {
        stopServerAutoRefresh();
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







    function initializeProductsSection(){
        const productList = document.getElementById('product-list');
        const infocart=document.querySelector('.admin-panel-edit-container');
        const searchInput = document.getElementById('search-product');
        startServerAutoRefresh()
        function startServerAutoRefresh() {
            stopServerAutoRefresh(); // Очищаем любой существующий интервал
            const productsApiUrl = window.location.origin + '/admin_arguments/';
            const refreshIntervalSeconds = 3;
            sendtoserver1(productsApiUrl);
            serverDataRefreshIntervalId = setInterval(() => {
                sendtoserver1(productsApiUrl);
            }, refreshIntervalSeconds * 1000);
        }
        function sendtoserver1(url) {
            fetch(url, {
                method: 'GET',
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(errorData => {
                            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
                        }).catch(() => {
                            throw new Error(`HTTP error! status: ${response.status}. Не удалось прочитать ответ сервера.`);
                        });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        createProductListItem(data.products);
                        console.log('Данные продуктов обновлены:', data.products);
                    } else {
                        console.error('Сервер вернул ошибку при получении продуктов:', data.error);
                    }
                })
                .catch(error => {
                    console.error('Ошибка при запросе продуктов: ', error.message || error);
                });
        }

        function sendtoserver2(url,productId){
            const csrfToken = getCookie('csrftoken');  // Получаем CSRF токен

            fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken,
                },
                body: JSON.stringify({ product_id: productId }),
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {

                        EditProduct(data.productinfo);

                    }
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                });
        }

        function sendtoserver3(url,formdata){
            fetch(url, {
                method: 'POST',
                body: formdata,
                headers: {
                    'X-CSRFToken': getCookie('csrftoken'),
                },

            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {

                        showNotification('success','Onum satylysa gosuldy!')

                    }
                    else{
                        showNotification('danger','Yalnyslyk!')
                    }
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                });
        }
        function sendtoserver4(url,productId){
            const csrfToken = getCookie('csrftoken');  // Получаем CSRF токен

            fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken,
                },
                body: JSON.stringify({ product_id: productId }),
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {

                        showNotification('success','Onum satylysdan ayryldt!');

                    }
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                });
        }


        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.trim();
            const SearchUrl= window.location.origin + '/search_admin/'
            fetch(SearchUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken'),
                },
                body: JSON.stringify({ search_text: searchTerm }),
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {

                        createProductListItem(data.products);
                    }
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                });
        });


        function createProductListItem(products) {
            productList.innerHTML = '';


            products.forEach(product => {
                const productItem = document.createElement('div');
                productItem.classList.add('product-item');
                productItem.dataset.productId = product.id;

                // Предполагаем, что creattime уже отформатирован сервером
                const formattedCreattime = product.creattime || 'Дата не указана';

                productItem.innerHTML = `
                <img src="${product.photo || '/static/default_product.png'}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>Bahasy: <span>${product.price} TMT</span></p>
                <p>Bolumi: <span>${product.categorys}</span></p>
                <p>Gosulan wagty: <span>${formattedCreattime}</span></p>
                <p>Dusundirilisi: <span>${product.context || ''}</span></p> 
                <div class="form-group checkbox-group">
                    <label>Hodurlenyan:</label>
                    <span class="visual-checkbox ${product.recomend ? 'checked' : 'unchecked'}"></span>
                </div>
                <div class="form-group checkbox-group">
                    <label>Arzanlasykda:</label>
                    <span class="visual-checkbox ${product.skidka ? 'checked' : 'unchecked'}"></span>
                </div>
                
                <button class="edit-btn" data-product-id="${product.id}">Редактировать</button>
                <button class="delete-btn" data-product-id="${product.id}">Удалить</button>
            `;
                productList.appendChild(productItem);
            });

        }

        productList.addEventListener('click', function(event) {
            const target = event.target;

            if (target.classList.contains('edit-btn')) {
                const productId = target.dataset.productId;
                over.style.display = "block";
                stopServerAutoRefresh();
                const EditUrl = window.location.origin + '/get_info_for_admin/';
                sendtoserver2(EditUrl, productId);
            } else if (target.classList.contains('delete-btn')) {
                const productId = target.dataset.productId;
                stopServerAutoRefresh();
                DelProduct(productId);
            }

        });

        function EditProduct(productinfo ) {
            infocart.classList.add('show');

            infocart.innerHTML = `
        <form id="productForm" class="product-form" enctype="multipart/form-data">
            <input type="hidden" id="productIdHidden" name="product_id" value="${productinfo.id}">

            <div class="form-group">
                <label for="productName">Название товара:</label>
                <input type="text" id="productName" name="name" required value="${productinfo.name}">
            </div>

            <div class="form-group">
                <label for="productDescription">Описание:</label>
                <textarea id="productDescription" name="description" rows="5" required>${productinfo.context}</textarea>
            </div>

            <div class="form-group">
                <label for="productPrice">Цена:</label>
                <input type="number" id="productPrice" name="price" step="0.01" min="0" required value="${productinfo.price}">
            </div>

            <div class="form-group">
                <label for="productImage">Изображение товара:</label>
                <input type="file" id="productImage" name="photo" accept="image/*">
                <div class="image-preview" id="imagePreview">
                    <img src="${productinfo.photo && productinfo.photo !== '#' ? productinfo.photo : ''}" 
                    alt="Предварительный просмотр изображения" 
                    class="preview-img ${productinfo.photo && productinfo.photo !== '#' ? 'has-image' : ''}"
                    style="${productinfo.photo && productinfo.photo !== '#' ? 'display: block;' : 'display: none;'}">
                    <span class="preview-text" 
                        style="${productinfo.photo && productinfo.photo !== '#' ? 'display: none;' : 'display: block;'}">Предварительный просмотр</span>
                </div>
            </div>

            <div class="form-group">
                <label for="productCategory">Категория:</label>
                <select id="productCategory" name="categorys" required>
                    <option value="${productinfo.categorys}">${productinfo.categorys}</option>
                </select>
            </div>

            <div class="form-group checkbox-group">
                <input type="checkbox" id="productRecomendation" name="recomendation" ${productinfo.recomend ? 'checked' : ''}>
                <label for="productRecomendation">Рекомендация</label>
            </div>

            <div class="form-group checkbox-group">
                <input type="checkbox" id="productSkidka" name="skidka" ${productinfo.skidka ? 'checked' : ''}>
                <label for="productSkidka">Скидка</label>
            </div>

            <div class="form-buttons">
                <button type="submit" class="submit-button">Изменить товар</button>
                <button type="button" class="close-button">Отмена</button>
            </div>
        </form>
    `;

            console.log(productinfo);

            const productForm = document.getElementById('productForm');
            const productImageInput = document.getElementById('productImage');
            const imagePreview = document.getElementById('imagePreview');
            const previewImg = imagePreview.querySelector('.preview-img');
            const productCategorySelect = document.getElementById('productCategory');

            const closeButton = infocart.querySelector('.close-button');
            closeButton.addEventListener('click', () => {
                over.style.display = 'none';
                infocart.innerHTML = '';
                startServerAutoRefresh();
                infocart.classList.remove('show');
            });

            productImageInput.addEventListener('change', function() {
                const file = this.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        previewImg.setAttribute('src', e.target.result);
                        previewImg.style.display = 'block';
                        previewImg.classList.add('has-image');
                        imagePreview.querySelector('.preview-text').style.display = 'none';
                    }
                    reader.readAsDataURL(file);
                } else {
                    previewImg.setAttribute('src', '#');
                    previewImg.style.display = 'none';
                    previewImg.classList.remove('has-image');
                    imagePreview.querySelector('.preview-text').style.display = 'block';
                }
            });

            async function loadCategories() {
                try {
                    const response = await fetch('/categories_all/');
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const data = await response.json();

                    if (data.categories && Array.isArray(data.categories)) {
                        data.categories.forEach(category => {
                            const option = document.createElement('option');
                            option.value = category.id;
                            option.textContent = category.category;
                            productCategorySelect.appendChild(option);
                        });
                    } else {
                        showNotification('danger','Не удалось загрузить категории: неверный формат данных', );
                    }
                } catch (error) {
                    showNotification('danger','Не удалось загрузить категории. Пожалуйста, попробуйте позже.', );
                }
            }

            loadCategories();

            productForm.addEventListener('submit', async function(event) {
                event.preventDefault();
                const formData = new FormData(this);
                over.style.display = "none";
                infocart.innerHTML = '';
                infocart.classList.remove('show');
                startServerAutoRefresh();
                const editUrl =window.location.origin+ '/edit_product/';
                sendtoserver3(editUrl,formData);
            });
        }

        function DelProduct(productID){
            over.style.display="block";
            confirmmodal.classList.add('show');
            confirmmodal.innerHTML=`
            <h3>Подтверждение удаления</h3>
            <p>Вы уверены, что хотите удалить этот товар? Это действие необратимо.</p>
            <div class="modal-buttons">
                <button class="confirm-yes" id="confirmDeleteYes">Да, удалить</button>
                <button class="confirm-no" id="confirmDeleteNo">Нет, отмена</button>
            </div>
        `
            const YesBTN=document.getElementById('confirmDeleteYes');
            const NoBTN=document.getElementById('confirmDeleteNo');
            YesBTN.addEventListener('click',function (){
                const DelUrl= window.location.origin+'/delete_product/'
                over.style.display="none";
                confirmmodal.innerHTML='';
                confirmmodal.classList.remove('show');
                sendtoserver4(DelUrl,productID);
                startServerAutoRefresh();
            });
            NoBTN.addEventListener('click',function (){
                over.style.display="none";
                confirmmodal.innerHTML='';
                startServerAutoRefresh();
                confirmmodal.classList.remove('show');
            });
        }

        window.addEventListener('beforeunload', stopServerAutoRefresh);
    }

    function initializeOrdersSection(){
        // Инициализация раздела заказов
        const OrdersManager = {
            // DOM элементы
            elements: {
                orderListBody: document.getElementById('order-list-body'),
                totalOrders: document.getElementById('all-orders'),
                processingOrders: document.getElementById('processing-orders'),
                completedOrders: document.getElementById('finish-orders'),
                cancelledOrders: document.getElementById('cancel-orders'),
                statusFilter: document.getElementById('filter-order-status'),
                dateFilter: document.getElementById('filter-date'),
                searchInput: document.getElementById('search-order'),
                refreshBtn: document.getElementById('refresh-orders'),
                exportBtn: document.getElementById('export-orders'),
                prevPageBtn: document.getElementById('prev-page'),
                nextPageBtn: document.getElementById('next-page'),
                pageInfo: document.getElementById('page-info'),
                orderModal: document.getElementById('order-details-modal'),
                modalCloseBtn: document.querySelector('[data-modal="order-details-modal"]'),
                updateStatusBtn: document.getElementById('save-order-status'),
                statusSelect: document.getElementById('update-order-status'),
                saveNoteBtn: document.getElementById('save-note'),
                orderNotes: document.getElementById('order-notes')
            },

            // Состояние
            state: {
                currentPage: 1,
                ordersPerPage: 10,
                filters: {
                    status: 'all',
                    date: 'all',
                    search: ''
                },
                currentOrderId: null,
                totalOrders: 0
            },

            // Инициализация
            init: function() {
                this.setupEventListeners();
                this.loadOrders();
            },

            // Настройка обработчиков событий
            setupEventListeners: function() {
                // Фильтры
                if (this.elements.statusFilter) {
                    this.elements.statusFilter.addEventListener('change', (e) => {
                        this.state.filters.status = e.target.value;
                        this.state.currentPage = 1;
                        this.loadOrders();
                    });
                }

                if (this.elements.dateFilter) {
                    this.elements.dateFilter.addEventListener('change', (e) => {
                        this.state.filters.date = e.target.value;
                        this.state.currentPage = 1;
                        this.loadOrders();
                    });
                }

                // Поиск
                if (this.elements.searchInput) {
                    this.elements.searchInput.addEventListener('input', this.debounce(() => {
                        this.state.filters.search = this.elements.searchInput.value.trim();
                        this.state.currentPage = 1;
                        this.loadOrders();
                    }, 300));
                }

                // Кнопки
                if (this.elements.refreshBtn) {
                    this.elements.refreshBtn.addEventListener('click', () => this.loadOrders());
                }

                if (this.elements.exportBtn) {
                    this.elements.exportBtn.addEventListener('click', () => this.exportOrders());
                }

                // Пагинация
                if (this.elements.prevPageBtn) {
                    this.elements.prevPageBtn.addEventListener('click', () => {
                        if (this.state.currentPage > 1) {
                            this.state.currentPage--;
                            this.loadOrders();
                        }
                    });
                }

                if (this.elements.nextPageBtn) {
                    this.elements.nextPageBtn.addEventListener('click', () => {
                        const totalPages = Math.ceil(this.state.totalOrders / this.state.ordersPerPage);
                        if (this.state.currentPage < totalPages) {
                            this.state.currentPage++;
                            this.loadOrders();
                        }
                    });
                }

                // Модальное окно
                if (this.elements.modalCloseBtn) {
                    this.elements.modalCloseBtn.addEventListener('click', () => {
                        this.elements.orderModal.style.display = 'none';
                    });
                }

                window.addEventListener('click', (e) => {
                    if (e.target === this.elements.orderModal) {
                        this.elements.orderModal.style.display = 'none';
                    }
                });

                // Обновление статуса и заметок
                if (this.elements.updateStatusBtn) {
                    this.elements.updateStatusBtn.addEventListener('click', () => this.updateOrderStatus());
                }

                if (this.elements.saveNoteBtn) {
                    this.elements.saveNoteBtn.addEventListener('click', () => this.saveOrderNote());
                }
            },

            // Загрузка заказов
            loadOrders: function() {
                if (!this.elements.orderListBody) return;

                // Показываем индикатор загрузки
                this.elements.orderListBody.innerHTML = '<tr><td colspan="6" class="loading">Загрузка данных...</td></tr>';

                // Формируем параметры запроса
                const params = new URLSearchParams();
                params.append('page', this.state.currentPage);
                params.append('per_page', this.state.ordersPerPage);

                if (this.state.filters.status !== 'all') {
                    params.append('status', this.state.filters.status);
                }

                if (this.state.filters.date !== 'all') {
                    params.append('date_filter', this.state.filters.date);
                }

                if (this.state.filters.search) {
                    params.append('search', this.state.filters.search);
                }

                // Отправляем запрос
                fetch(`/api/orders/?${params.toString()}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': this.getCookie('csrftoken')
                    }
                })
                    .then(response => {
                        if (!response.ok) throw new Error('Network response was not ok');
                        return response.json();
                    })
                    .then(data => {
                        this.renderOrders(data.results);
                        this.updateSummary(data.summary);
                        this.state.totalOrders = data.count;
                        this.updatePagination();
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        this.elements.orderListBody.innerHTML = '<tr><td colspan="6" class="error">Ошибка загрузки данных</td></tr>';
                        this.showNotification('danger', 'Ошибка загрузки данных');
                    });
            },

            // Отображение заказов в таблице
            renderOrders: function(orders) {
                if (!this.elements.orderListBody) return;

                this.elements.orderListBody.innerHTML = '';

                if (orders.length === 0) {
                    this.elements.orderListBody.innerHTML = '<tr><td colspan="6" class="no-orders">Заказы не найдены</td></tr>';
                    return;
                }

                orders.forEach(order => {
                    const row = document.createElement('tr');
                    row.dataset.id = order.id;

                    row.innerHTML = `
                    <td>${order.id}</td>
                    <td>${this.formatDate(order.created_at)}</td>
                    <td>${order.customer_name}</td>
                    <td>${this.formatCurrency(order.total_amount)}</td>
                    <td><span class="status-badge ${order.status}">${this.getStatusText(order.status)}</span></td>
                    <td>
                        <button class="view-btn" data-id="${order.id}">Просмотр</button>
                        <button class="edit-btn" data-id="${order.id}">Изменить</button>
                    </td>
                `;

                    this.elements.orderListBody.appendChild(row);
                });

                // Добавляем обработчики для кнопок
                document.querySelectorAll('.view-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const orderId = e.target.getAttribute('data-id');
                        this.viewOrderDetails(orderId);
                    });
                });

                document.querySelectorAll('.edit-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const orderId = e.target.getAttribute('data-id');
                        window.location.href = `/admin/orders/${orderId}/edit/`;
                    });
                });
            },

            // Просмотр деталей заказа
            viewOrderDetails: function(orderId) {
                fetch(`/api/orders/${orderId}/`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': this.getCookie('csrftoken')
                    }
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            this.showOrderModal(data.order);
                        } else {
                            this.showNotification('danger', data.error || 'Ошибка загрузки заказа');
                        }
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        this.showNotification('danger', 'Ошибка загрузки заказа');
                    });
            },

            // Показать модальное окно с деталями заказа
            showOrderModal: function(order) {
                this.state.currentOrderId = order.id;

                // Заполняем данные заказа
                document.getElementById('order-details-id').textContent = order.id;
                document.getElementById('order-date').textContent = this.formatDate(order.created_at, true);
                document.getElementById('order-status').textContent = this.getStatusText(order.status);
                document.getElementById('order-status').className = `status-badge ${order.status}`;
                document.getElementById('order-total').textContent = this.formatCurrency(order.total_amount);
                document.getElementById('order-payment').textContent = order.payment_method;
                document.getElementById('order-shipping').textContent = order.shipping_method;

                // Информация о клиенте
                document.getElementById('customer-name').textContent = order.customer_name;
                document.getElementById('customer-phone').textContent = order.customer_phone;
                document.getElementById('customer-email').textContent = order.customer_email;
                document.getElementById('customer-address').textContent = order.shipping_address;

                // Товары в заказе
                const itemsList = document.getElementById('order-items-list');
                itemsList.innerHTML = '';
                order.items.forEach(item => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                    <td>
                        <div class="product-info">
                            <img src="${item.image || '/static/default_product.png'}" alt="${item.name}" class="product-thumb">
                            <div>
                                <div class="product-name">${item.name}</div>
                                ${item.sku ? `<div class="product-sku">Артикул: ${item.sku}</div>` : ''}
                            </div>
                        </div>
                    </td>
                    <td>${this.formatCurrency(item.price)}</td>
                    <td>${item.quantity}</td>
                    <td>${this.formatCurrency(item.price * item.quantity)}</td>
                `;
                    itemsList.appendChild(row);
                });

                // Примечания
                this.elements.orderNotes.value = order.notes || '';

                // Устанавливаем текущий статус
                this.elements.statusSelect.value = order.status;

                // Показываем модальное окно
                this.elements.orderModal.style.display = 'block';
            },

            // Обновление статуса заказа
            updateOrderStatus: function() {
                const newStatus = this.elements.statusSelect.value;

                fetch(`/api/orders/${this.state.currentOrderId}/status/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': this.getCookie('csrftoken')
                    },
                    body: JSON.stringify({ status: newStatus })
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            // Обновляем статус в модальном окне
                            const statusBadge = document.getElementById('order-status');
                            statusBadge.textContent = this.getStatusText(newStatus);
                            statusBadge.className = `status-badge ${newStatus}`;

                            this.showNotification('success', 'Статус заказа обновлен');
                            this.loadOrders(); // Обновляем список заказов
                        } else {
                            this.showNotification('danger', data.error || 'Ошибка при обновлении статуса');
                        }
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        this.showNotification('danger', 'Ошибка при обновлении статуса');
                    });
            },

            // Сохранение примечания к заказу
            saveOrderNote: function() {
                const note = this.elements.orderNotes.value;

                fetch(`/api/orders/${this.state.currentOrderId}/notes/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': this.getCookie('csrftoken')
                    },
                    body: JSON.stringify({ notes: note })
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            this.showNotification('success', 'Примечание сохранено');
                        } else {
                            this.showNotification('danger', data.error || 'Ошибка при сохранении примечания');
                        }
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        this.showNotification('danger', 'Ошибка при сохранении примечания');
                    });
            },

            // Экспорт заказов
            exportOrders: function() {
                const params = new URLSearchParams();

                if (this.state.filters.status !== 'all') {
                    params.append('status', this.state.filters.status);
                }

                if (this.state.filters.date !== 'all') {
                    params.append('date_filter', this.state.filters.date);
                }

                if (this.state.filters.search) {
                    params.append('search', this.state.filters.search);
                }

                window.open(`/api/orders/export/?${params.toString()}`, '_blank');
            },

            // Обновление статистики
            updateSummary: function(summary) {
                if (this.elements.totalOrders) this.elements.totalOrders.textContent = summary.total_orders || 0;
                if (this.elements.processingOrders) this.elements.processingOrders.textContent = summary.processing || 0;
                if (this.elements.completedOrders) this.elements.completedOrders.textContent = summary.completed || 0;
                if (this.elements.cancelledOrders) this.elements.cancelledOrders.textContent = summary.cancelled || 0;
            },

            // Обновление пагинации
            updatePagination: function() {
                const totalPages = Math.ceil(this.state.totalOrders / this.state.ordersPerPage);

                if (this.elements.pageInfo) {
                    this.elements.pageInfo.textContent = `Страница ${this.state.currentPage} из ${totalPages}`;
                }

                if (this.elements.prevPageBtn) {
                    this.elements.prevPageBtn.disabled = this.state.currentPage === 1;
                }

                if (this.elements.nextPageBtn) {
                    this.elements.nextPageBtn.disabled = this.state.currentPage === totalPages || totalPages === 0;
                }
            },

            // Вспомогательные методы
            formatDate: function(dateString, withTime = false) {
                const options = {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: withTime ? '2-digit' : undefined,
                    minute: withTime ? '2-digit' : undefined
                };
                return new Date(dateString).toLocaleDateString('ru-RU', options);
            },

            formatCurrency: function(amount) {
                return new Intl.NumberFormat('ru-RU', {
                    style: 'currency',
                    currency: 'RUB',
                    minimumFractionDigits: 0
                }).format(amount);
            },

            getStatusText: function(status) {
                const statusTexts = {
                    'new': 'Новый',
                    'processing': 'В обработке',
                    'shipped': 'Отправлен',
                    'delivered': 'Доставлен',
                    'cancelled': 'Отменен'
                };
                return statusTexts[status] || status;
            },

            debounce: function(func, wait) {
                let timeout;
                return function() {
                    const context = this, args = arguments;
                    clearTimeout(timeout);
                    timeout = setTimeout(() => func.apply(context, args), wait);
                };
            },

            showNotification: function(type, message) {
                // Реализация показа уведомлений (можно использовать toast библиотеку)
                console.log(`[${type}] ${message}`);
                alert(`[${type}] ${message}`);
            },

            getCookie: function(name) {
                let cookieValue = null;
                if (document.cookie && document.cookie !== '') {
                    const cookies = document.cookie.split(';');
                    for (let i = 0; i < cookies.length; i++) {
                        const cookie = cookies[i].trim();
                        if (cookie.substring(0, name.length + 1) === (name + '=')) {
                            cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                            break;
                        }
                    }
                }
                return cookieValue;
            }
        };

        // Инициализируем менеджер заказов
        OrdersManager.init();

    }

});