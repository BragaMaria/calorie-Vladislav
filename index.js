
document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('add-product');
    const clearBtn = document.getElementById('clear-table');
    const tableBody = document.querySelector('#products-table tbody');
    const productNameInput = document.getElementById('product-name');
    const autocompleteList = document.getElementById('autocomplete-list');
    const productWeightInput = document.getElementById('product-weight');

    let allProducts = []; // Все продукты из API
    let selectedProducts = []; // Добавленные продукты в таблицу

    // Загрузка продуктов из API
    async function loadProducts() {
        try {
            const response = await fetch('https://x8ki-letl-twmt.n7.xano.io/api:72aaN4WY/products', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer F5ru3Jo_Uowdkilf7F0Kog1TFLw'
                }
            });
            if (!response.ok) {
                throw new Error('Ошибка загрузки продуктов');
            }
            allProducts = await response.json();
            console.log(allProducts)
        } catch (error) {
            console.error(error);
            alert('Не удалось загрузить данные продуктов');
        }
    }

    // Автокомплит
    productNameInput.addEventListener('input', () => {
        const value = productNameInput.value.toLowerCase();
        autocompleteList.innerHTML = '';
        if (!value) return;

        const filtered = allProducts.filter(product => product.name.toLowerCase().startsWith(value));
        filtered.forEach(product => {
            const li = document.createElement('li');
            li.textContent = product.name;
            li.addEventListener('click', () => {
                productNameInput.value = product.name;
                autocompleteList.innerHTML = '';
            });
            autocompleteList.appendChild(li);
        });
    });

    // Добавление продукта
    addBtn.addEventListener('click', () => {
        const name = productNameInput.value.trim();
        const weight = parseFloat(productWeightInput.value);

        if (!name || isNaN(weight) || weight <= 0) {
            alert('Введите правильные данные');
            return;
        }

        const productData = allProducts.find(p => p.name.toLowerCase() === name.toLowerCase());
        if (!productData) {
            alert('Продукт не найден');
            return;
        }

        const product = {
            name,
            weight,
            protein: (productData.protein_per_100g * weight) / 100,
            fat: (productData.fat_per_100g * weight) / 100,
            carbs: (productData.carbs_per_100g * weight) / 100,
            calories: (productData.calories_per_100g * weight) / 100
        };

        selectedProducts.push(product);
        renderTable();
        clearInputs();
    });

    // Отрисовка таблицы
    function renderTable() {
        tableBody.innerHTML = '';
        let totals = { weight: 0, protein: 0, fat: 0, carbs: 0, calories: 0 };

        selectedProducts.forEach((product, index) => {
            totals.weight += product.weight;
            totals.protein += product.protein;
            totals.fat += product.fat;
            totals.carbs += product.carbs;
            totals.calories += product.calories;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${product.name}</td>
                <td>${product.weight.toFixed(2)}</td>
                <td>${product.protein.toFixed(2)}</td>
                <td>${product.fat.toFixed(2)}</td>
                <td>${product.carbs.toFixed(2)}</td>
                <td>${product.calories.toFixed(2)}</td>
                <td><button class="remove-btn" data-index="${index}">Удалить</button></td>
            `;
            tableBody.appendChild(row);
        });

        // Итоги
        document.getElementById('total-weight').textContent = totals.weight.toFixed(2);
        document.getElementById('total-protein').textContent = totals.protein.toFixed(2);
        document.getElementById('total-fat').textContent = totals.fat.toFixed(2);
        document.getElementById('total-carbs').textContent = totals.carbs.toFixed(2);
        document.getElementById('total-calories').textContent = totals.calories.toFixed(2);

        // На 100г
        

        // Обработчики удаления
        document.querySelectorAll('.remove-btn').forEach(btn => btn.addEventListener('click', removeProduct));
    }

    function removeProduct(e) {
        const index = parseInt(e.target.dataset.index);
        selectedProducts.splice(index, 1);
        renderTable();
    }

    function clearTable() {
        selectedProducts = [];
        renderTable();
    }

    function clearInputs() {
        productNameInput.value = '';
        productWeightInput.value = '';
        autocompleteList.innerHTML = '';
        
    }

    clearBtn.addEventListener('click', clearTable);

    // Загрузка данных при старте
    loadProducts();
});