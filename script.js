document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const genderBtns = document.querySelectorAll('.gender-btn');
    
    const ageInput = document.getElementById('age');
    
    const heightInput = document.getElementById('height');
    const heightSlider = document.getElementById('height-slider');
    const heightUnit = document.getElementById('height-unit');
    
    const weightInput = document.getElementById('weight');
    const weightSlider = document.getElementById('weight-slider');
    const weightUnit = document.getElementById('weight-unit');
    
    const activitySelect = document.getElementById('activity');
    const calculateBtn = document.getElementById('calculate-btn');
    
    const resultsPanel = document.getElementById('results-panel');
    const bmiValueEl = document.getElementById('bmi-value');
    const bmiCategoryEl = document.getElementById('bmi-category');
    const circularProgress = document.querySelector('.circular-progress');
    
    const idealWeightEl = document.getElementById('ideal-weight');
    const tdeeEl = document.getElementById('tdee');
    const waterIntakeEl = document.getElementById('water-intake');
    const bmrEl = document.getElementById('bmr');
    const adviceContentEl = document.getElementById('advice-content');
    


    // Functions


    function syncInputs(input, slider) {
        input.addEventListener('input', () => {
            slider.value = input.value;
        });
        slider.addEventListener('input', () => {
            input.value = slider.value;
        });
    }

    // Event Listeners


    genderBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            genderBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            this.querySelector('input').checked = true;
        });
    });

    syncInputs(heightInput, heightSlider);
    syncInputs(weightInput, weightSlider);

    calculateBtn.addEventListener('click', () => {
        calculateMetrics();
    });

    function calculateMetrics() {
        let weight = parseFloat(weightInput.value);
        let height = parseFloat(heightInput.value);
        const age = parseInt(ageInput.value);
        const gender = document.querySelector('input[name="gender"]:checked').value;
        const activityMultiplier = parseFloat(activitySelect.value);

        if (!weight || !height || !age) {
            alert('Please fill in all fields correctly.');
            return;
        }

        let weightKg = weight;
        let heightCm = height;

        const heightM = heightCm / 100;
        const bmi = weightKg / (heightM * heightM);
        
        // BMR Calculation (Mifflin-St Jeor Equation)
        let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
        bmr += (gender === 'male') ? 5 : -161;

        // TDEE (Total Daily Energy Expenditure)
        const tdee = bmr * activityMultiplier;

        // Ideal Weight (Devine Formula)
        let idealWeightKg;
        if (gender === 'male') {
            idealWeightKg = 50 + 0.9 * (heightCm - 152.4);
        } else {
            idealWeightKg = 45.5 + 0.9 * (heightCm - 152.4);
        }
        
        let idealWeightText = `${(idealWeightKg * 0.9).toFixed(1)} - ${(idealWeightKg * 1.1).toFixed(1)} kg`;

        // Daily Water Intake (approx 35ml per kg of body weight)
        const waterLiters = (weightKg * 35) / 1000;

        displayResults(bmi, bmr, tdee, idealWeightText, waterLiters);
    }

    function displayResults(bmi, bmr, tdee, idealWeightText, waterLiters) {
        resultsPanel.style.display = 'flex';
        // force reflow
        void resultsPanel.offsetWidth;
        resultsPanel.classList.remove('hidden');

        // Animation for BMI
        let startBmi = 0;
        const animationDuration = 1000;
        const frameRate = 30;
        const totalFrames = Math.round(animationDuration / frameRate);
        let frame = 0;

        const bmiInterval = setInterval(() => {
            frame++;
            const progress = frame / totalFrames;
            const currentBmi = startBmi + (bmi - startBmi) * progress;
            bmiValueEl.textContent = currentBmi.toFixed(1);

            if (frame >= totalFrames) {
                clearInterval(bmiInterval);
                bmiValueEl.textContent = bmi.toFixed(1);
            }
        }, frameRate);

        // Determine category, color and advice
        let category = '';
        let color = '';
        let adviceHtml = '';
        let progressDegree = 0;

        if (bmi < 18.5) {
            category = 'Underweight';
            color = 'var(--underweight)';
            progressDegree = (bmi / 40) * 360; // scale based on max ~40
            adviceHtml = `
                <p><strong>Dietary Focus:</strong> Focus on nutrient-dense healthy foods to build mass.</p>
                <ul>
                    <li><strong>Healthy Foods:</strong> Eat more fresh fruits, leafy vegetables, and healthy grains.</li>
                    <li><strong>Proteins:</strong> Include lentils, nuts, beans, and healthy dairy products.</li>
                    <li><strong>Fats:</strong> Avocados, olive oil, and nut butters are excellent for healthy calorie density.</li>
                </ul>
                <p><strong>Suggestion:</strong> Incorporate strength training to build muscle rather than just gaining fat.</p>
            `;
        } else if (bmi >= 18.5 && bmi <= 24.9) {
            category = 'Normal Weight';
            color = 'var(--normal)';
            progressDegree = (bmi / 40) * 360;
            adviceHtml = `
                <p><strong>Dietary Focus:</strong> Maintain your healthy lifestyle with a balanced diet.</p>
                <ul>
                    <li><strong>Healthy Foods:</strong> Focus on fresh fruits, green vegetables, and healthy whole grains.</li>
                    <li><strong>Hydration:</strong> Drink plenty of water throughout the day.</li>
                    <li><strong>Micronutrients:</strong> Eat a colorful variety of fruits and vegetables daily to ensure adequate vitamins and minerals.</li>
                </ul>
                <p><strong>Suggestion:</strong> Mix cardio and strength training to maintain your physique and cardiovascular health.</p>
            `;
        } else if (bmi >= 25 && bmi <= 29.9) {
            category = 'Overweight';
            color = 'var(--overweight)';
            progressDegree = (bmi / 40) * 360;
            adviceHtml = `
                <p><strong>Dietary Focus:</strong> Create a slight caloric deficit while prioritizing satiating healthy foods.</p>
                <ul>
                    <li><strong>Healthy Foods:</strong> Eat plenty of fresh fruits, leafy vegetables, and healthy plant-based foods.</li>
                    <li><strong>Fiber:</strong> Load up on leafy greens, legumes, and oats to improve digestion and satiety.</li>
                    <li><strong>Avoid:</strong> Minimize refined sugars and highly processed foods.</li>
                </ul>
                <p><strong>Suggestion:</strong> Aim for at least 150 minutes of moderate aerobic activity per week.</p>
            `;
        } else {
            category = 'Obese';
            color = 'var(--obese)';
            progressDegree = Math.min((bmi / 40) * 360, 360);
            adviceHtml = `
                <p><strong>Dietary Focus:</strong> Focus on sustainable, long-term dietary changes rather than crash diets.</p>
                <ul>
                    <li><strong>Portion Control:</strong> Be mindful of serving sizes and consider eating smaller, frequent meals.</li>
                    <li><strong>Healthy Foods:</strong> Prioritize fresh fruits, vegetables, and natural healthy foods over processed items.</li>
                    <li><strong>Liquid Calories:</strong> Swap sugary drinks and sodas for water, herbal teas, or black coffee.</li>
                </ul>
                <p><strong>Suggestion:</strong> Start with low-impact exercises like walking or swimming to protect your joints, and consider consulting a healthcare professional.</p>
            `;
        }

        bmiCategoryEl.textContent = category;
        bmiCategoryEl.style.color = color;
        bmiValueEl.style.color = color;
        
        setTimeout(() => {
            circularProgress.style.background = `conic-gradient(${color} ${progressDegree}deg, #e2e8f0 0deg)`;
        }, 100);

        // Update Insights
        idealWeightEl.textContent = idealWeightText;
        tdeeEl.textContent = Math.round(tdee) + ' kcal';
        waterIntakeEl.textContent = waterLiters.toFixed(1) + ' L';
        bmrEl.textContent = Math.round(bmr) + ' kcal';
        
        adviceContentEl.innerHTML = adviceHtml;
        
        // Scroll to results on mobile
        if(window.innerWidth <= 768) {
            resultsPanel.scrollIntoView({ behavior: 'smooth' });
        }
    }
});
