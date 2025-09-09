document.addEventListener('DOMContentLoaded', () => {
    const state = {
        caloriesGoal: 2000,
        savedFoods: [],
        today: {
            foods: [],
            totalCalories: 0,
            totalProtein: 0,
            totalCarbs: 0,
            totalFat: 0,
        }
    };

    // UI Elements
    const caloriesConsumedEl = document.getElementById('calories-consumed');
    const caloriesGoalEl = document.getElementById('calories-goal');
    const proteinConsumedEl = document.getElementById('protein-consumed');
    const carbsConsumedEl = document.getElementById('carbs-consumed');
    const fatConsumedEl = document.getElementById('fat-consumed');
    const todayFoodListEl = document.getElementById('today-food-list');
    const progressCircle = document.querySelector('.progress-circle');

    const addFoodBtn = document.getElementById('add-food-btn');
    const modal = document.getElementById('add-food-modal');
    const closeModalBtn = document.querySelector('.close-btn');
    const foodForm = document.getElementById('food-form');
    const savedFoodsDatalist = document.getElementById('saved-foods-list');

    const navDashboard = document.getElementById('nav-dashboard');
    const navProgress = document.getElementById('nav-progress');
    const navProfile = document.getElementById('nav-profile');

    const dashboardSection = document.getElementById('dashboard');
    const progressSection = document.getElementById('progress');
    const profileSection = document.getElementById('profile');
    
    const goalCaloriesInput = document.getElementById('goal-calories-input');
    const saveProfileBtn = document.getElementById('save-profile');

    function saveData() {
        localStorage.setItem('nutriTrackState', JSON.stringify(state));
    }

    function loadData() {
        const savedState = localStorage.getItem('nutriTrackState');
        if (savedState) {
            const loaded = JSON.parse(savedState);
            // Reset daily progress if it's a new day
            const today = new Date().toISOString().slice(0, 10);
            if (loaded.date !== today) {
                state.caloriesGoal = loaded.caloriesGoal;
                state.savedFoods = loaded.savedFoods || [];
                state.date = today;
            } else {
                Object.assign(state, loaded);
                if (!state.savedFoods) state.savedFoods = [];
            }
        }
        state.date = new Date().toISOString().slice(0, 10);
    }

    function updateFoodSuggestions() {
        savedFoodsDatalist.innerHTML = '';
        state.savedFoods.forEach(food => {
            const option = document.createElement('option');
            option.value = food.name;
            savedFoodsDatalist.appendChild(option);
        });
    }

    function updateUI() {
        state.today.totalCalories = state.today.foods.reduce((sum, food) => sum + food.calories, 0);
        state.today.totalProtein = state.today.foods.reduce((sum, food) => sum + food.protein, 0);
        state.today.totalCarbs = state.today.foods.reduce((sum, food) => sum + food.carbs, 0);
        state.today.totalFat = state.today.foods.reduce((sum, food) => sum + food.fat, 0);

        caloriesConsumedEl.textContent = state.today.totalCalories;
        caloriesGoalEl.textContent = state.caloriesGoal;
        goalCaloriesInput.value = state.caloriesGoal;

        proteinConsumedEl.textContent = `${state.today.totalProtein}g`;
        carbsConsumedEl.textContent = `${state.today.totalCarbs}g`;
        fatConsumedEl.textContent = `${state.today.totalFat}g`;

        const percentage = state.caloriesGoal > 0 ? (state.today.totalCalories / state.caloriesGoal) * 100 : 0;
        progressCircle.style.background = `conic-gradient(#4CAF50 ${percentage}%, #f0f0f0 ${percentage}%)`;

        todayFoodListEl.innerHTML = '';
        if (state.today.foods.length === 0) {
            todayFoodListEl.innerHTML = '<li>No has añadido nada todavía.</li>';
        } else {
            state.today.foods.forEach(food => {
                const li = document.createElement('li');
                li.textContent = `${food.name} - ${food.calories} kcal`;
                todayFoodListEl.appendChild(li);
            });
        }
        updateFoodSuggestions();
        saveData();
    }

    // Modal Logic
    addFoodBtn.addEventListener('click', () => modal.style.display = 'block');
    closeModalBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    // Add Food Logic
    foodForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const foodNameInput = document.getElementById('food-name');
        const newFood = {
            name: foodNameInput.value,
            calories: parseInt(document.getElementById('food-calories').value) || 0,
            protein: parseInt(document.getElementById('food-protein').value) || 0,
            carbs: parseInt(document.getElementById('food-carbs').value) || 0,
            fat: parseInt(document.getElementById('food-fat').value) || 0,
        };

        // Save the food for reuse if it's new
        const isNewFood = !state.savedFoods.some(food => food.name.toLowerCase() === newFood.name.toLowerCase());
        if (isNewFood && newFood.name.trim() !== '') {
            state.savedFoods.push({ ...newFood });
        }

        state.today.foods.push(newFood);
        foodForm.reset();
        modal.style.display = 'none';
        updateUI();
    });

    // Autocomplete food data
    document.getElementById('food-name').addEventListener('input', (e) => {
        const selectedFoodName = e.target.value;
        const savedFood = state.savedFoods.find(food => food.name.toLowerCase() === selectedFoodName.toLowerCase());

        if (savedFood) {
            document.getElementById('food-calories').value = savedFood.calories;
            document.getElementById('food-protein').value = savedFood.protein;
            document.getElementById('food-carbs').value = savedFood.carbs;
            document.getElementById('food-fat').value = savedFood.fat;
        }
    });

    // Navigation Logic
    function navigate(target) {
        [dashboardSection, progressSection, profileSection].forEach(s => s.classList.add('hidden'));
        [navDashboard, navProgress, navProfile].forEach(b => b.classList.remove('active'));
        
        document.getElementById(target).classList.remove('hidden');
        document.getElementById(`nav-${target}`).classList.add('active');
    }

    navDashboard.addEventListener('click', () => navigate('dashboard'));
    navProgress.addEventListener('click', () => navigate('progress'));
    navProfile.addEventListener('click', () => navigate('profile'));

    // Profile Logic
    saveProfileBtn.addEventListener('click', () => {
        const newGoal = parseInt(goalCaloriesInput.value);
        if (newGoal > 0) {
            state.caloriesGoal = newGoal;
            updateUI();
            alert('Objetivo guardado.');
        }
    });

    // Initial Load
    loadData();
    updateUI();
});