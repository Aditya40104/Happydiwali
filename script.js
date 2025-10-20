// ===== GLOBAL VARIABLES =====
let userPreferences = {
    name: '',
    favoriteColor: '',
    joySource: '',
    celebrationStyle: ''
};

let gameStates = {
    memorySequence: [],
    memoryUserInput: [],
    memoryLevel: 1,
    triviaQuestionIndex: 0,
    triviaScore: 0,
    diyasLit: 0,
    claimsRemaining: 3,
    giftsWon: [],
    storyStep: 0,
    storyPath: [],
    crackersBurst: 0,
    selectedColor: '#FFFFFF',
    sweetsRemaining: 20,
    sweetsGiven: {
        family: 0,
        friends: 0,
        elders: 0,
        children: 0
    }
};

let soundEnabled = true;
let musicPlaying = false;

// Trivia Questions
const triviaQuestions = [
    {
        question: "What does Diwali celebrate?",
        options: ["Victory of light over darkness", "New Year", "Harvest season", "Wedding season"],
        correct: 0
    },
    {
        question: "How many days is Diwali celebrated?",
        options: ["3 days", "5 days", "7 days", "1 day"],
        correct: 1
    },
    {
        question: "What is the main sweet associated with Diwali?",
        options: ["Laddu", "Jalebi", "Gulab Jamun", "All of the above"],
        correct: 3
    },
    {
        question: "Which goddess is primarily worshipped during Diwali?",
        options: ["Saraswati", "Durga", "Lakshmi", "Parvati"],
        correct: 2
    },
    {
        question: "What does lighting diyas symbolize?",
        options: ["Decoration", "Dispelling darkness and ignorance", "Attracting wealth", "Religious ritual"],
        correct: 1
    }
];

// Story scenarios
const storyScenarios = [
    {
        scenario: "decorate",
        text: "You spend the morning decorating your home with beautiful diyas and rangoli patterns. The house looks magical! Next, your family is preparing for the evening celebrations. What would you like to do?",
        choices: [
            { text: "🍬 Help make traditional sweets", value: "cook_evening" },
            { text: "👗 Get ready in festive clothes", value: "dress_up" },
            { text: "🎆 Prepare fireworks for the night", value: "fireworks" },
            { text: "🙏 Perform Lakshmi Puja", value: "puja" }
        ]
    },
    {
        scenario: "cook",
        text: "You help prepare delicious laddu and barfi with your family. The kitchen smells amazing! As evening approaches, what catches your attention?",
        choices: [
            { text: "🪔 The beautiful diya arrangements", value: "admire_diyas" },
            { text: "🎵 Traditional music playing nearby", value: "music" },
            { text: "👨‍👩‍👧‍👦 Neighbors visiting with gifts", value: "neighbors" },
            { text: "🎆 Fireworks starting in the distance", value: "watch_fireworks" }
        ]
    },
    {
        scenario: "shop",
        text: "You buy beautiful new clothes and some gifts for family. While shopping, you meet an old friend who invites you to their Diwali celebration. What do you do?",
        choices: [
            { text: "🎉 Accept the invitation happily", value: "friend_party" },
            { text: "🏠 Politely decline to stay with family", value: "family_first" },
            { text: "🤝 Invite them to your celebration instead", value: "invite_friend" },
            { text: "⏰ Plan to visit after family celebration", value: "visit_later" }
        ]
    },
    {
        scenario: "pray",
        text: "You visit the temple and receive blessings from the priest. The atmosphere is peaceful and spiritual. As you return home, you notice:",
        choices: [
            { text: "🎨 Children making rangoli in the street", value: "join_rangoli" },
            { text: "🎶 A cultural program happening nearby", value: "cultural_program" },
            { text: "🍬 People sharing sweets with everyone", value: "share_sweets" },
            { text: "✨ The entire neighborhood lit up beautifully", value: "neighborhood_lights" }
        ]
    }
];

// ===== UTILITY FUNCTIONS =====
function playSound(soundId) {
    if (soundEnabled) {
        const sound = document.getElementById(soundId);
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Sound play failed:', e));
        }
    }
}

// Enhanced firework system with better aesthetics
let fireworkParticles = [];
let fireworkAnimationFrame = null;

function createFirework(x, y, intensity = 'normal') {
    const canvas = document.getElementById('fireworksCanvas');
    if (!canvas) return;
    
    const particleCount = intensity === 'grand' ? 60 : 30;
    const colors = ['#FFD700', '#FFA500', '#FF6B35', '#FF1493', '#4169E1', '#00FF00', '#FFFFFF', '#FF69B4'];
    
    // Create a burst pattern with multiple colors
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 3 + Math.random() * 4;
        
        const particle = {
            x: x,
            y: y,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 100,
            maxLife: 100,
            size: 2 + Math.random() * 2,
            decay: 0.98
        };
        
        fireworkParticles.push(particle);
    }
    
    // Start animation if not already running
    if (!fireworkAnimationFrame) {
        animateFireworks();
    }
}

function animateFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear with slight fade effect for trails
    ctx.fillStyle = 'rgba(5, 10, 20, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw particles
    for (let i = fireworkParticles.length - 1; i >= 0; i--) {
        const p = fireworkParticles[i];
        
        // Update position
        p.x += p.vx;
        p.y += p.vy;
        
        // Apply gravity and air resistance
        p.vy += 0.15; // gravity
        p.vx *= p.decay;
        p.vy *= p.decay;
        
        // Decrease life
        p.life--;
        
        // Remove dead particles
        if (p.life <= 0) {
            fireworkParticles.splice(i, 1);
            continue;
        }
        
        // Draw particle with glow effect
        const alpha = p.life / p.maxLife;
        
        // Outer glow
        ctx.save();
        ctx.globalAlpha = alpha * 0.3;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Main particle
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    // Continue animation if particles exist
    if (fireworkParticles.length > 0) {
        fireworkAnimationFrame = requestAnimationFrame(animateFireworks);
    } else {
        fireworkAnimationFrame = null;
    }
}

function getURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        name: urlParams.get('name') || 'Friend',
        color: urlParams.get('color') || 'gold',
        joy: urlParams.get('joy') || 'lights',
        style: urlParams.get('style') || 'traditional'
    };
}

function updateGreetingPreview() {
    const name = document.getElementById('userName')?.value || 'You';
    const color = userPreferences.favoriteColor || 'golden';
    const joy = userPreferences.joySource || 'beautiful';
    
    const preview = document.getElementById('greetingPreview');
    if (preview) {
        preview.innerHTML = `
            <p class="preview-text">
                ✨ Hello ${name}! Your ${color} Diwali celebration will be filled with ${joy} moments! ✨
            </p>
        `;
    }
}

// ===== LANDING PAGE FUNCTIONS =====
function initializeLandingPage() {
    // Name input event listener
    const nameInput = document.getElementById('userName');
    if (nameInput) {
        nameInput.addEventListener('input', function() {
            userPreferences.name = this.value;
            updateGreetingPreview();
        });
    }

    // Color selection
    const colorButtons = document.querySelectorAll('.color-btn');
    colorButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            colorButtons.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            userPreferences.favoriteColor = this.dataset.color;
            updateGreetingPreview();
            playSound('clickSound');
        });
    });

    // Joy source selection
    const joyButtons = document.querySelectorAll('.joy-btn');
    joyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            joyButtons.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            userPreferences.joySource = this.dataset.joy;
            updateGreetingPreview();
            playSound('clickSound');
        });
    });

    // Celebration style selection
    const styleButtons = document.querySelectorAll('.style-btn');
    styleButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            styleButtons.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            userPreferences.celebrationStyle = this.dataset.style;
            updateGreetingPreview();
            playSound('clickSound');
        });
    });

    // Interactive diyas on landing page
    const interactiveDiyas = document.querySelectorAll('.interactive-diya');
    interactiveDiyas.forEach((diya, index) => {
        diya.addEventListener('click', function() {
            if (this.dataset.lit === 'false') {
                this.dataset.lit = 'true';
                this.style.animation = 'diyaFlicker 2s ease-in-out infinite';
                playSound('clickSound');
                
                // Create small firework effect
                const rect = this.getBoundingClientRect();
                createFirework(rect.left + rect.width/2, rect.top + rect.height/2);
            }
        });
    });

    // Celebrate button
    const celebrateBtn = document.getElementById('celebrateBtn');
    if (celebrateBtn) {
        celebrateBtn.addEventListener('click', function() {
            const name = document.getElementById('userName')?.value.trim();
            
            if (!name) {
                alert('Please enter your name to continue your Diwali journey! 🪔');
                document.getElementById('userName')?.focus();
                return;
            }

            // Build URL with all preferences
            const params = new URLSearchParams({
                name: name,
                color: userPreferences.favoriteColor || 'gold',
                joy: userPreferences.joySource || 'lights',
                style: userPreferences.celebrationStyle || 'traditional'
            });

            window.location.href = `wish.html?${params.toString()}`;
        });
    }

    // Surprise button - random preferences
    const surpriseBtn = document.getElementById('surpriseBtn');
    if (surpriseBtn) {
        surpriseBtn.addEventListener('click', function() {
            const name = document.getElementById('userName')?.value.trim() || 'Surprise Guest';
            const colors = ['gold', 'purple', 'red', 'blue'];
            const joys = ['family', 'sweets', 'lights', 'gifts'];
            const styles = ['traditional', 'modern', 'eco', 'grand'];
            
            const params = new URLSearchParams({
                name: name,
                color: colors[Math.floor(Math.random() * colors.length)],
                joy: joys[Math.floor(Math.random() * joys.length)],
                style: styles[Math.floor(Math.random() * styles.length)]
            });

            window.location.href = `wish.html?${params.toString()}`;
        });
    }

    // Initialize mini games
    initializeMemoryGame();
    initializeTriviaGame();
}

// ===== MEMORY GAME =====
function initializeMemoryGame() {
    const memoryGameBtn = document.getElementById('memoryGameBtn');
    const memoryGame = document.getElementById('memoryGame');
    const patternButtons = document.querySelectorAll('.pattern-btn');
    const gameStatus = document.getElementById('gameStatus');

    if (memoryGameBtn) {
        memoryGameBtn.addEventListener('click', function() {
            if (memoryGame.style.display === 'none' || !memoryGame.style.display) {
                memoryGame.style.display = 'block';
                startMemoryGame();
            } else {
                memoryGame.style.display = 'none';
            }
        });
    }

    patternButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            if (gameStates.memorySequence.length > 0) {
                handleMemoryInput(this.dataset.color);
            }
        });
    });

    function startMemoryGame() {
        gameStates.memorySequence = [];
        gameStates.memoryUserInput = [];
        gameStates.memoryLevel = 1;
        addToMemorySequence();
    }

    function addToMemorySequence() {
        const colors = ['red', 'yellow', 'green', 'blue'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        gameStates.memorySequence.push(randomColor);
        playSequence();
    }

    function playSequence() {
        gameStatus.textContent = 'Watch the pattern!';
        let index = 0;
        
        const interval = setInterval(() => {
            if (index >= gameStates.memorySequence.length) {
                clearInterval(interval);
                gameStatus.textContent = 'Now repeat the pattern!';
                return;
            }
            
            const color = gameStates.memorySequence[index];
            const btn = document.querySelector(`[data-color="${color}"]`);
            
            btn.classList.add('active');
            playSound('clickSound');
            
            setTimeout(() => {
                btn.classList.remove('active');
            }, 400);
            
            index++;
        }, 600);
    }

    function handleMemoryInput(color) {
        gameStates.memoryUserInput.push(color);
        
        const btn = document.querySelector(`[data-color="${color}"]`);
        btn.classList.add('active');
        setTimeout(() => btn.classList.remove('active'), 200);
        
        // Check if input matches sequence so far
        const currentIndex = gameStates.memoryUserInput.length - 1;
        if (gameStates.memoryUserInput[currentIndex] !== gameStates.memorySequence[currentIndex]) {
            gameStatus.textContent = 'Wrong! Try again from level 1.';
            setTimeout(startMemoryGame, 1500);
            return;
        }
        
        // Check if sequence is complete
        if (gameStates.memoryUserInput.length === gameStates.memorySequence.length) {
            gameStates.memoryLevel++;
            gameStates.memoryUserInput = [];
            
            if (gameStates.memoryLevel <= 5) {
                gameStatus.textContent = `Great! Level ${gameStates.memoryLevel}`;
                setTimeout(addToMemorySequence, 1000);
            } else {
                gameStatus.textContent = '🎉 Congratulations! You mastered the Rangoli pattern! 🎉';
            }
        }
    }
}

// ===== TRIVIA GAME =====
function initializeTriviaGame() {
    const triviaGameBtn = document.getElementById('triviaGameBtn');
    const triviaGame = document.getElementById('triviaGame');

    if (triviaGameBtn) {
        triviaGameBtn.addEventListener('click', function() {
            if (triviaGame.style.display === 'none' || !triviaGame.style.display) {
                triviaGame.style.display = 'block';
                startTriviaGame();
            } else {
                triviaGame.style.display = 'none';
            }
        });
    }

    function startTriviaGame() {
        gameStates.triviaQuestionIndex = 0;
        gameStates.triviaScore = 0;
        showTriviaQuestion();
    }

    function showTriviaQuestion() {
        if (gameStates.triviaQuestionIndex >= triviaQuestions.length) {
            showTriviaResults();
            return;
        }

        const question = triviaQuestions[gameStates.triviaQuestionIndex];
        const questionElement = document.getElementById('triviaQuestion');
        const optionsElement = document.getElementById('triviaOptions');
        const scoreElement = document.getElementById('triviaScore');

        if (questionElement) questionElement.textContent = question.question;
        
        if (optionsElement) {
            optionsElement.innerHTML = '';
            question.options.forEach((option, index) => {
                const btn = document.createElement('button');
                btn.className = 'trivia-option';
                btn.textContent = option;
                btn.addEventListener('click', () => handleTriviaAnswer(index, question.correct));
                optionsElement.appendChild(btn);
            });
        }
        
        if (scoreElement) {
            scoreElement.textContent = `Score: ${gameStates.triviaScore}/${gameStates.triviaQuestionIndex}`;
        }
    }

    function handleTriviaAnswer(selectedIndex, correctIndex) {
        const options = document.querySelectorAll('.trivia-option');
        
        options.forEach((option, index) => {
            option.disabled = true;
            if (index === correctIndex) {
                option.classList.add('correct');
            } else if (index === selectedIndex && selectedIndex !== correctIndex) {
                option.classList.add('incorrect');
            }
        });

        if (selectedIndex === correctIndex) {
            gameStates.triviaScore++;
            playSound('clickSound');
        }

        gameStates.triviaQuestionIndex++;
        setTimeout(() => {
            options.forEach(option => {
                option.classList.remove('correct', 'incorrect');
                option.disabled = false;
            });
            showTriviaQuestion();
        }, 1500);
    }

    function showTriviaResults() {
        const questionElement = document.getElementById('triviaQuestion');
        const optionsElement = document.getElementById('triviaOptions');
        const scoreElement = document.getElementById('triviaScore');

        if (questionElement) {
            questionElement.innerHTML = `
                <h3>🎊 Quiz Complete! 🎊</h3>
                <p>Your Diwali knowledge score: ${gameStates.triviaScore}/${triviaQuestions.length}</p>
                <p>${gameStates.triviaScore === triviaQuestions.length ? 'Perfect! You are a Diwali expert! 🏆' : 
                    gameStates.triviaScore >= 3 ? 'Great job! You know Diwali well! 🌟' : 
                    'Keep learning about this beautiful festival! 📚'}</p>
            `;
        }
        
        if (optionsElement) optionsElement.innerHTML = '';
        if (scoreElement) scoreElement.textContent = `Final Score: ${gameStates.triviaScore}/${triviaQuestions.length}`;
    }
}

// ===== WISH PAGE FUNCTIONS =====
function initializeWishPage() {
    const params = getURLParameters();
    userPreferences = { ...userPreferences, ...params };

    // Setup canvas for fireworks
    setupFireworksCanvas();

    // Display personalized greeting
    displayPersonalizedGreeting();

    // Initialize all interactive sections
    initializeDiyaLighting();
    initializeClaimGift();
    initializeAmbienceControls();
    initializeCrackerBurst();
    initializeRangoliCreator();
    initializeSweetDistribution();

    // Setup completion tracking
    checkCompletionStatus();
}

function setupFireworksCanvas() {
    const canvas = document.getElementById('fireworksCanvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Fill canvas with dark background initially
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgba(5, 10, 20, 1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        // Welcome fireworks show - runs for 10 seconds only
        let fireworkCount = 0;
        const maxFireworks = 8; // Total fireworks in 10 seconds
        
        const welcomeShow = setInterval(() => {
            if (document.visibilityState === 'visible' && fireworkCount < maxFireworks) {
                // Random position in upper 60% of screen
                const x = (canvas.width * 0.2) + Math.random() * (canvas.width * 0.6);
                const y = (canvas.height * 0.15) + Math.random() * (canvas.height * 0.45);
                
                createFirework(x, y, 'normal');
                fireworkCount++;
            }
            
            // Stop after 10 seconds (8 fireworks at ~1.25s intervals)
            if (fireworkCount >= maxFireworks) {
                clearInterval(welcomeShow);
            }
        }, 1250); // Fire every 1.25 seconds for 10 seconds total
    }
}

function displayPersonalizedGreeting() {
    const greetingElement = document.getElementById('personalGreeting');
    const blessingElement = document.getElementById('blessingText');
    const personalizedElement = document.getElementById('personalizedMessage');

    if (greetingElement) {
        greetingElement.textContent = `🪔 Happy Diwali, ${userPreferences.name}! 🪔`;
    }

    if (personalizedElement) {
        const colorMessages = {
            'gold': 'May your life sparkle with golden opportunities and prosperity!',
            'purple': 'May your celebrations be as royal and magnificent as purple skies!',
            'red': 'May your heart be filled with the passionate joy of this festive season!',
            'blue': 'May peace and tranquility flow through your life like serene blue waters!'
        };

        const joyMessages = {
            'family': 'Your love for family time shows the true spirit of Diwali - togetherness and unity!',
            'sweets': 'Your sweet tooth will be satisfied with all the delicious treats this festival brings!',
            'lights': 'Like the diyas you love, may you illuminate every path you walk!',
            'gifts': 'Your generous spirit of gift-giving will return to you multiplied!'
        };

        const styleMessages = {
            'traditional': 'Your respect for traditions keeps the ancient wisdom alive for future generations.',
            'modern': 'Your modern approach brings fresh energy to timeless celebrations!',
            'eco': 'Your eco-conscious celebration shows love for both tradition and Mother Earth!',
            'grand': 'Your grand celebration style will create memories that last a lifetime!'
        };

        personalizedElement.innerHTML = `
            <p><strong>🎨 Your Color Choice:</strong> ${colorMessages[userPreferences.color] || colorMessages['gold']}</p>
            <p><strong>💫 Your Joy Source:</strong> ${joyMessages[userPreferences.joy] || joyMessages['lights']}</p>
            <p><strong>🎊 Your Style:</strong> ${styleMessages[userPreferences.style] || styleMessages['traditional']}</p>
        `;
    }
}

// ===== DIYA LIGHTING SECTION =====
function initializeDiyaLighting() {
    const diyaItems = document.querySelectorAll('.diya-item');
    
    diyaItems.forEach((diya, index) => {
        diya.addEventListener('click', function() {
            if (this.dataset.lit === 'false') {
                lightDiya(this, index);
            }
        });
    });
}

function lightDiya(diyaElement, index) {
    diyaElement.dataset.lit = 'true';
    gameStates.diyasLit++;
    
    // Update progress
    updateDiyaProgress();
    
    // Play sound and create firework
    playSound('diyaSound');
    const rect = diyaElement.getBoundingClientRect();
    createFirework(rect.left + rect.width/2, rect.top + rect.height/2);
    
    // Special messages for each diya
    const diyaMessages = [
        "Wealth flows to you like rivers of gold! 💰",
        "Perfect health illuminates your body and soul! 🌟",
        "Happiness dances in every moment of your life! 💃",
        "Peace surrounds you like gentle moonlight! 🌙",
        "Love multiplies in your heart every day! ❤️",
        "Success follows your every endeavor! 🏆"
    ];
    
    // Show temporary message
    showTemporaryMessage(diyaMessages[index]);
    
    // Check if all diyas are lit
    if (gameStates.diyasLit === 6) {
        setTimeout(() => {
            showDiyaCompletionCelebration();
        }, 1000);
    }
}

function updateDiyaProgress() {
    const diyaCount = document.getElementById('diyaCount');
    const progressFill = document.getElementById('progressFill');
    
    if (diyaCount) diyaCount.textContent = gameStates.diyasLit;
    if (progressFill) {
        const percentage = (gameStates.diyasLit / 6) * 100;
        progressFill.style.width = `${percentage}%`;
    }
}

function showDiyaCompletionCelebration() {
    // Create aesthetic fireworks
    for (let i = 0; i < 4; i++) {
        setTimeout(() => {
            const canvas = document.getElementById('fireworksCanvas');
            if (canvas) {
                const x = (canvas.width * 0.25) + Math.random() * (canvas.width * 0.5);
                const y = (canvas.height * 0.2) + Math.random() * (canvas.height * 0.4);
                createFirework(x, y, 'normal');
            }
        }, i * 300);
    }
    
    showTemporaryMessage("🎉 All Diyas Lit! Your life is now illuminated with all blessings! 🎉", 3000);
    playSound('celebrationSound');
}

function showTemporaryMessage(message, duration = 2000) {
    // Create and show temporary message overlay
    const messageDiv = document.createElement('div');
    messageDiv.className = 'temporary-message';
    messageDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 215, 0, 0.9);
        color: #1a0033;
        padding: 1rem 2rem;
        border-radius: 15px;
        font-size: 1.2rem;
        font-weight: 600;
        z-index: 1000;
        box-shadow: 0 0 30px rgba(255, 215, 0, 0.8);
        animation: messagePopIn 0.5s ease-out;
    `;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'messagePopOut 0.5s ease-in';
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 500);
    }, duration);
}

// ===== CLAIM GIFT SECTION =====
function initializeClaimGift() {
    const claimBtn = document.getElementById('claimBtn');
    const mysteryBox = document.getElementById('mysteryBox');
    
    if (claimBtn) {
        claimBtn.addEventListener('click', function() {
            if (gameStates.claimsRemaining > 0 && !this.disabled) {
                claimGift();
            } else if (gameStates.claimsRemaining === 0) {
                showTemporaryMessage("No more claims left! Check your gifts below! 🎁");
            }
        });
    }
    
    // Add click event to mystery box for extra interactivity
    if (mysteryBox) {
        mysteryBox.addEventListener('click', function() {
            if (gameStates.claimsRemaining > 0 && claimBtn && !claimBtn.disabled) {
                claimGift();
            }
        });
    }
}

function claimGift() {
    const claimBtn = document.getElementById('claimBtn');
    const mysteryBox = document.getElementById('mysteryBox');
    const claimsLeftElement = document.getElementById('claimsLeft');
    
    if (!mysteryBox || !claimBtn) return;
    
    claimBtn.disabled = true;
    gameStates.claimsRemaining--;
    
    // Update claims counter
    if (claimsLeftElement) claimsLeftElement.textContent = gameStates.claimsRemaining;
    
    // Add opening animation
    mysteryBox.classList.add('opening');
    
    playSound('spinSound');
    
    setTimeout(() => {
        // All possible gifts with emojis
        const gifts = [
            { name: "Premium Chocolates", emoji: "🍫" },
            { name: "Decorative Lantern", emoji: "🏮" },
            { name: "Sweet Box", emoji: "🍬" },
            { name: "Crackers Pack", emoji: "🎇" },
            { name: "Vodka Bottle", emoji: "�" },
            { name: "Rum Bottle", emoji: "🥃" },
            { name: "Russian Vodka", emoji: "�🇺" }
        ];
        
        // Select random gift
        const randomIndex = Math.floor(Math.random() * gifts.length);
        const wonGift = gifts[randomIndex];
        
        gameStates.giftsWon.push(wonGift);
        showGiftWon(wonGift);
        updateGiftDisplay();
        
        // Remove opening animation
        mysteryBox.classList.remove('opening');
        
        claimBtn.disabled = false;
        
        if (gameStates.claimsRemaining === 0) {
            claimBtn.innerHTML = '<span class="btn-icon">🎉</span><span class="btn-text">All Gifts Claimed!</span>';
            claimBtn.disabled = true;
        }
    }, 1500);
}

function showGiftWon(gift) {
    playSound('celebrationSound');
    
    // Create firework at gift box center
    const mysteryBox = document.getElementById('mysteryBox');
    if (mysteryBox) {
        const rect = mysteryBox.getBoundingClientRect();
        createFirework(rect.left + rect.width/2, rect.top + rect.height/2);
        
        // Create multiple fireworks for celebration
        setTimeout(() => createFirework(rect.left + rect.width/2 - 100, rect.top + rect.height/2), 200);
        setTimeout(() => createFirework(rect.left + rect.width/2 + 100, rect.top + rect.height/2), 400);
    }
    
    showTemporaryMessage(
        `🎊 Congratulations ${userPreferences.name}! 🎊\n\nYou won: ${gift.emoji} ${gift.name} ${gift.emoji}\n\nWhat an amazing gift!`, 
        4000
    );
}

function updateGiftDisplay() {
    const giftList = document.getElementById('giftList');
    if (giftList) {
        giftList.innerHTML = '';
        gameStates.giftsWon.forEach(gift => {
            const giftElement = document.createElement('div');
            giftElement.className = 'gift-item';
            giftElement.textContent = `${gift.emoji} ${gift.name}`;
            giftList.appendChild(giftElement);
        });
    }
}

// ===== STORY SECTION =====
function initializeStorySection() {
    gameStates.storyStep = 0;
    gameStates.storyPath = [];
    showCurrentStory();
    
    // Add event listeners to story choices
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('story-choice')) {
            handleStoryChoice(e.target.dataset.choice);
        }
    });
}

function showCurrentStory() {
    const storyText = document.getElementById('storyText');
    const storyChoices = document.getElementById('storyChoices');
    const storyProgress = document.getElementById('storyProgress');
    const storyPath = document.getElementById('storyPath');
    
    if (gameStates.storyStep === 0) {
        // Initial story
        if (storyText) {
            storyText.textContent = "The festival of lights has begun! You wake up to the sweet aroma of festive preparations. What do you do first?";
        }
        
        if (storyChoices) {
            storyChoices.innerHTML = `
                <button class="story-choice" data-choice="decorate">🪔 Decorate the house with diyas</button>
                <button class="story-choice" data-choice="cook">🍬 Help prepare traditional sweets</button>
                <button class="story-choice" data-choice="shop">🛒 Go shopping for new clothes</button>
                <button class="story-choice" data-choice="pray">🙏 Visit the temple for blessings</button>
            `;
        }
    } else if (gameStates.storyStep < 5) {
        // Find the current scenario based on last choice
        const lastChoice = gameStates.storyPath[gameStates.storyPath.length - 1];
        const currentScenario = storyScenarios.find(s => s.scenario === lastChoice);
        
        if (currentScenario && storyText && storyChoices) {
            storyText.textContent = currentScenario.text;
            
            storyChoices.innerHTML = '';
            currentScenario.choices.forEach(choice => {
                const button = document.createElement('button');
                button.className = 'story-choice';
                button.dataset.choice = choice.value;
                button.textContent = choice.text;
                storyChoices.appendChild(button);
            });
        }
    } else {
        // Story complete
        showStoryComplete();
    }
    
    // Update progress
    if (storyProgress) {
        storyProgress.textContent = `${gameStates.storyStep + 1}/5`;
    }
    
    if (storyPath) {
        storyPath.innerHTML = `Your Journey: ${gameStates.storyPath.map(path => 
            path.charAt(0).toUpperCase() + path.slice(1).replace('_', ' ')
        ).join(' → ')}`;
    }
}

function handleStoryChoice(choice) {
    gameStates.storyPath.push(choice);
    gameStates.storyStep++;
    
    playSound('clickSound');
    
    // Add some delay for better UX
    setTimeout(() => {
        showCurrentStory();
    }, 300);
    
    if (gameStates.storyStep >= 5) {
        setTimeout(() => {
            showStoryComplete();
        }, 1000);
    }
}

function showStoryComplete() {
    const storyText = document.getElementById('storyText');
    const storyChoices = document.getElementById('storyChoices');
    
    if (storyText) {
        storyText.innerHTML = `
            <h3>🌟 Your Diwali Story Complete! 🌟</h3>
            <p>What a beautiful Diwali journey you've had! Your choices have created a unique celebration story filled with ${userPreferences.name}'s personal touch.</p>
            <p>The memories you've made through your journey of ${gameStates.storyPath.join(', ')} will shine bright in your heart forever!</p>
            <p>🎊 Thank you for sharing your Diwali celebration with us! 🎊</p>
        `;
    }
    
    if (storyChoices) {
        storyChoices.innerHTML = `
            <button class="story-choice" onclick="initializeStorySection()">🔄 Start New Story</button>
        `;
    }
    
    // Create celebration fireworks
    setTimeout(() => {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const canvas = document.getElementById('fireworksCanvas');
                if (canvas) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height * 0.6;
                    createFirework(x, y);
                }
            }, i * 500);
        }
    }, 500);
    
    playSound('celebrationSound');
}

// ===== AMBIENCE CONTROLS =====
function initializeAmbienceControls() {
    const playMusicBtn = document.getElementById('playMusic');
    const toggleSoundsBtn = document.getElementById('toggleSounds');
    const volumeSlider = document.getElementById('volumeSlider');
    const backgroundMusic = document.getElementById('backgroundMusic');
    
    if (playMusicBtn) {
        playMusicBtn.addEventListener('click', function() {
            const musicIcon = this.querySelector('.music-icon');
            const musicText = this.querySelector('.music-text');
            
            if (musicPlaying) {
                // Pause music
                musicPlaying = false;
                if (backgroundMusic) backgroundMusic.pause();
                if (musicIcon) musicIcon.textContent = '🎵';
                if (musicText) musicText.textContent = 'Play Festive Music';
            } else {
                // Play music
                musicPlaying = true;
                if (backgroundMusic) {
                    backgroundMusic.volume = (volumeSlider ? volumeSlider.value / 100 : 0.5);
                    backgroundMusic.play().catch(e => {
                        console.log('Music play failed:', e);
                        showTemporaryMessage("Please click again to play music. Browser requires user interaction.");
                        musicPlaying = false;
                    });
                }
                if (musicIcon) musicIcon.textContent = '⏸️';
                if (musicText) musicText.textContent = 'Pause Music';
            }
        });
    }
    
    if (toggleSoundsBtn) {
        toggleSoundsBtn.addEventListener('click', function() {
            const soundIcon = this.querySelector('.sound-icon');
            const soundText = this.querySelector('.sound-text');
            
            soundEnabled = !soundEnabled;
            
            if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
            if (soundText) soundText.textContent = `Sound Effects: ${soundEnabled ? 'ON' : 'OFF'}`;
        });
    }
    
    if (volumeSlider) {
        volumeSlider.addEventListener('input', function() {
            const volume = this.value / 100;
            if (backgroundMusic) backgroundMusic.volume = volume;
        });
    }
}

// ===== SHARING OPTIONS =====
function initializeSharingOptions() {
    const whatsappShare = document.getElementById('whatsappShare');
    const downloadGreeting = document.getElementById('downloadGreeting');
    const copyLink = document.getElementById('copyLink');
    
    if (whatsappShare) {
        whatsappShare.addEventListener('click', function() {
            const message = `🪔 Celebrating Diwali with ${userPreferences.name}! 🪔\n\nJoin my personalized Diwali celebration: ${window.location.href}\n\nMay this festival of lights bring joy, prosperity, and happiness to your life! ✨\n\n#Diwali #FestivalOfLights #Celebration`;
            const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });
    }
    
    if (downloadGreeting) {
        downloadGreeting.addEventListener('click', function() {
            // In a real implementation, you'd use html2canvas or similar library
            showTemporaryMessage("Download feature would capture your personalized greeting as an image! 📸");
        });
    }
    
    if (copyLink) {
        copyLink.addEventListener('click', function() {
            navigator.clipboard.writeText(window.location.href).then(() => {
                showTemporaryMessage("Link copied to clipboard! Share your Diwali celebration! 🔗");
            }).catch(() => {
                showTemporaryMessage("Unable to copy link. Please copy it manually from the address bar.");
            });
        });
    }
}

// ===== CRACKER BURST ACTIVITY =====
function initializeCrackerBurst() {
    const crackerItems = document.querySelectorAll('.cracker-item');
    const resetBtn = document.getElementById('resetCrackers');
    
    crackerItems.forEach((cracker, index) => {
        cracker.addEventListener('click', function() {
            if (this.dataset.burst === 'false') {
                burstCracker(this, index);
            }
        });
    });
    
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            resetCrackers();
        });
    }
}

function burstCracker(crackerElement, index) {
    crackerElement.dataset.burst = 'true';
    gameStates.crackersBurst++;
    
    // Update counter
    const crackersBurstElement = document.getElementById('crackersBurst');
    if (crackersBurstElement) {
        crackersBurstElement.textContent = gameStates.crackersBurst;
    }
    
    // Play cracker sound
    playSound('crackerSound');
    
    // Create spectacular fireworks
    const rect = crackerElement.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    // Multiple fireworks for cracker burst with varied positions
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            createFirework(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 50, 'normal');
        }, i * 150);
    }
    
    // Show burst message
    const crackerTypes = {
        'rocket': '🚀 Rocket soars high into the sky!',
        'sparkler': '✨ Sparkler creates magical trails!',
        'bomb': '💥 BOOM! Atom bomb shakes the ground!',
        'flower': '🌺 Flower pot blooms with colors!',
        'chakri': '🌀 Chakri spins with joy!'
    };
    
    const type = crackerElement.dataset.type;
    showTemporaryMessage(crackerTypes[type] || '🎆 Cracker bursts beautifully!');
    
    // Check if all crackers burst
    if (gameStates.crackersBurst === 6) {
        setTimeout(() => {
            showTemporaryMessage('🎊 All crackers burst! The sky is lit with celebrations! 🎊', 3000);
            // Grand finale fireworks - more aesthetic
            for (let i = 0; i < 10; i++) {
                setTimeout(() => {
                    const canvas = document.getElementById('fireworksCanvas');
                    if (canvas) {
                        const x = (canvas.width * 0.2) + Math.random() * (canvas.width * 0.6);
                        const y = (canvas.height * 0.1) + Math.random() * (canvas.height * 0.5);
                        createFirework(x, y, i === 9 ? 'grand' : 'normal');
                    }
                }, i * 200);
            }
        }, 1000);
    }
}

function resetCrackers() {
    const crackerItems = document.querySelectorAll('.cracker-item');
    crackerItems.forEach(cracker => {
        cracker.dataset.burst = 'false';
    });
    
    gameStates.crackersBurst = 0;
    const crackersBurstElement = document.getElementById('crackersBurst');
    if (crackersBurstElement) {
        crackersBurstElement.textContent = '0';
    }
    
    showTemporaryMessage('Crackers reset! Ready for another round! 🎆');
}

// ===== RANGOLI CREATOR ACTIVITY =====
function initializeRangoliCreator() {
    const rangoliGrid = document.getElementById('rangoliGrid');
    const colorPalette = document.querySelectorAll('.palette-color');
    const clearBtn = document.getElementById('clearRangoli');
    const saveBtn = document.getElementById('saveRangoli');
    
    // Create grid cells
    if (rangoliGrid) {
        rangoliGrid.innerHTML = '';
        for (let i = 0; i < 100; i++) { // 10x10 grid
            const cell = document.createElement('div');
            cell.className = 'rangoli-cell';
            cell.dataset.color = '';
            
            cell.addEventListener('click', function() {
                this.style.background = gameStates.selectedColor;
                this.dataset.color = gameStates.selectedColor;
                playSound('clickSound');
            });
            
            // Also allow drawing by dragging
            cell.addEventListener('mouseenter', function(e) {
                if (e.buttons === 1) { // Left mouse button is pressed
                    this.style.background = gameStates.selectedColor;
                    this.dataset.color = gameStates.selectedColor;
                }
            });
            
            rangoliGrid.appendChild(cell);
        }
    }
    
    // Color palette selection
    colorPalette.forEach(colorBtn => {
        colorBtn.addEventListener('click', function() {
            colorPalette.forEach(btn => btn.classList.remove('selected'));
            this.classList.add('selected');
            gameStates.selectedColor = this.dataset.color;
            playSound('clickSound');
        });
    });
    
    // Clear button
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            const cells = document.querySelectorAll('.rangoli-cell');
            cells.forEach(cell => {
                cell.style.background = 'rgba(255, 255, 255, 0.1)';
                cell.dataset.color = '';
            });
            showTemporaryMessage('Rangoli cleared! Create a new masterpiece! 🎨');
        });
    }
    
    // Save button
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            showTemporaryMessage('Beautiful Rangoli! Your creativity brings joy to Diwali! 🌺', 3000);
            // In a real implementation, you could save the design or take a screenshot
            playSound('celebrationSound');
        });
    }
}

// ===== SWEET DISTRIBUTION ACTIVITY =====
function initializeSweetDistribution() {
    const giveButtons = document.querySelectorAll('.give-sweet-btn');
    
    giveButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const person = this.dataset.person;
            giveSweet(person, this);
        });
    });
}

function giveSweet(person, buttonElement) {
    if (gameStates.sweetsRemaining <= 0) {
        showTemporaryMessage('No more sweets left! You have shared all your joy! 🍬');
        return;
    }
    
    gameStates.sweetsRemaining--;
    gameStates.sweetsGiven[person]++;
    
    // Update sweet count
    const sweetCountElement = document.getElementById('sweetCount');
    if (sweetCountElement) {
        sweetCountElement.textContent = gameStates.sweetsRemaining;
    }
    
    // Update person card
    const personCard = buttonElement.closest('.person-card');
    if (personCard) {
        const countElement = personCard.querySelector('.person-count');
        if (countElement) {
            countElement.textContent = `${gameStates.sweetsGiven[person]} sweets`;
        }
        
        // Add animation
        personCard.style.animation = 'none';
        setTimeout(() => {
            personCard.style.animation = 'basketBounce 0.5s ease-out';
        }, 10);
    }
    
    // Play sound
    playSound('clickSound');
    
    // Show sweet messages
    const messages = {
        family: '👨‍👩‍👧‍👦 Family is delighted! Love multiplies when shared!',
        friends: '👫 Friends are so happy! Friendship grows sweeter!',
        elders: '👴 Elders bless you! Respect brings prosperity!',
        children: '👶 Children are thrilled! Their joy is priceless!'
    };
    
    if (gameStates.sweetsGiven[person] % 3 === 0) {
        showTemporaryMessage(messages[person]);
    }
    
    // Update message
    const sweetMessage = document.getElementById('sweetMessage');
    if (sweetMessage) {
        if (gameStates.sweetsRemaining === 0) {
            sweetMessage.innerHTML = '🎉 All sweets distributed! You have spread joy to everyone! May sweetness return to you multiplied! ✨';
            sweetMessage.style.background = 'rgba(255, 215, 0, 0.2)';
            sweetMessage.style.borderColor = '#FFD700';
            
            // Disable all buttons
            document.querySelectorAll('.give-sweet-btn').forEach(btn => {
                btn.disabled = true;
            });
            
            // Celebration fireworks - aesthetic positioning
            for (let i = 0; i < 4; i++) {
                setTimeout(() => {
                    const canvas = document.getElementById('fireworksCanvas');
                    if (canvas) {
                        const x = (canvas.width * 0.25) + Math.random() * (canvas.width * 0.5);
                        const y = (canvas.height * 0.2) + Math.random() * (canvas.height * 0.45);
                        createFirework(x, y, 'normal');
                    }
                }, i * 350);
            }
            playSound('celebrationSound');
        } else {
            sweetMessage.innerHTML = `Keep sharing! ${gameStates.sweetsRemaining} sweets remaining 🍬`;
        }
    }
}

// ===== COMPLETION TRACKING =====
function checkCompletionStatus() {
    setInterval(() => {
        const allDiyasLit = gameStates.diyasLit === 6;
        const wheelSpun = gameStates.spinsRemaining < 3;
        const storyProgressed = gameStates.storyStep > 0;
        
        if (allDiyasLit && wheelSpun && storyProgressed) {
            // Show completion celebration if not already shown
            const celebration = document.getElementById('completionCelebration');
            if (celebration && celebration.style.display === 'none') {
                showCompletionCelebration();
            }
        }
    }, 2000);
}

function showCompletionCelebration() {
    const celebration = document.getElementById('completionCelebration');
    if (celebration) {
        celebration.style.display = 'flex';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            celebration.style.display = 'none';
        }, 5000);
        
        // Create spectacular fireworks with better positioning
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const canvas = document.getElementById('fireworksCanvas');
                if (canvas) {
                    const x = (canvas.width * 0.2) + Math.random() * (canvas.width * 0.6);
                    const y = (canvas.height * 0.15) + Math.random() * (canvas.height * 0.5);
                    createFirework(x, y, i >= 6 ? 'grand' : 'normal');
                }
            }, i * 250);
        }
        
        playSound('celebrationSound');
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Add CSS animations dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes messagePopIn {
            0% {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.5);
            }
            100% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
        }
        
        @keyframes messagePopOut {
            0% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
            100% {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.5);
            }
        }
        
        @keyframes fadeIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Initialize based on current page
    if (window.location.pathname.includes('wish.html')) {
        initializeWishPage();
    } else {
        initializeLandingPage();
    }
    
    // Add click sound to all interactive elements
    document.addEventListener('click', function(e) {
        if (e.target.matches('button, .interactive-diya, .diya-item, .pattern-btn')) {
            playSound('clickSound');
        }
    });
    
    console.log('🪔 Diwali Celebration Website Loaded Successfully! 🪔');
});