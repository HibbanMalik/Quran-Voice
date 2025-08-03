// Dua & Zikr Application
class DuaApp {
    constructor() {
        this.duas = [];
        this.filteredDuas = [];
        this.favorites = JSON.parse(localStorage.getItem('duaFavorites') || '[]');
        this.currentCategory = 'all';
        this.currentSearch = '';
        
        this.init();
    }

    init() {
        this.loadDuas();
        this.setupEventListeners();
        this.renderFavorites();
    }

    // Comprehensive dua data
    loadDuas() {
        this.duas = [
            // Morning Adhkar
            {
                id: 1,
                title: "Morning Remembrance",
                arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
                translation: "We have reached the morning and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without any partner.",
                reference: "Muslim 4/2088",
                category: "morning",
                times: 1
            },
            {
                id: 2,
                title: "Morning Protection",
                arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ الَّتِي لاَ يُجَاوِزُهُنَّ بَرٌّ وَلاَ فَاجِرٌ",
                translation: "I seek refuge in Allah's perfect words which neither the upright nor the corrupt can overcome.",
                reference: "Muslim 4/2088",
                category: "morning",
                times: 3
            },
            {
                id: 3,
                title: "Morning Tasbih",
                arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
                translation: "Glory be to Allah and His is the praise.",
                reference: "Muslim 4/2071",
                category: "morning",
                times: 100
            },

            // Evening Adhkar
            {
                id: 4,
                title: "Evening Remembrance",
                arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
                translation: "We have reached the evening and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without any partner.",
                reference: "Muslim 4/2088",
                category: "evening",
                times: 1
            },
            {
                id: 5,
                title: "Evening Protection",
                arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ الَّتِي لاَ يُجَاوِزُهُنَّ بَرٌّ وَلاَ فَاجِرٌ",
                translation: "I seek refuge in Allah's perfect words which neither the upright nor the corrupt can overcome.",
                reference: "Muslim 4/2088",
                category: "evening",
                times: 3
            },
            {
                id: 6,
                title: "Evening Tasbih",
                arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
                translation: "Glory be to Allah and His is the praise.",
                reference: "Muslim 4/2071",
                category: "evening",
                times: 100
            },

            // Protection Duas
            {
                id: 7,
                title: "Ayat Al-Kursi",
                arabic: "اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلاَ يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلاَّ بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالأَرْضَ وَلاَ يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
                translation: "Allah - there is no deity except Him, the Ever-Living, the Self-Sustaining. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.",
                reference: "Quran 2:255",
                category: "protection",
                times: 1
            },
            {
                id: 8,
                title: "The Three Quls",
                arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ، اللَّهُ الصَّمَدُ، لَمْ يَلِدْ وَلَمْ يُولَدْ، وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
                translation: "Say, 'He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.'",
                reference: "Quran 112:1-4",
                category: "protection",
                times: 3
            },
            {
                id: 9,
                title: "Mu'awwidhatayn",
                arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ، مِن شَرِّ مَا خَلَقَ، وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ، وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ، وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
                translation: "Say, 'I seek refuge in the Lord of daybreak, from the evil of that which He created, and from the evil of darkness when it settles, and from the evil of the blowers in knots, and from the evil of an envier when he envies.'",
                reference: "Quran 113:1-5",
                category: "protection",
                times: 3
            },

            // Forgiveness Duas
            {
                id: 10,
                title: "Seeking Forgiveness",
                arabic: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
                translation: "My Lord, forgive me and accept my repentance, for You are the Ever-Accepting of repentance, the Most Merciful.",
                reference: "Abu Dawud 1516",
                category: "forgiveness",
                times: 1
            },
            {
                id: 11,
                title: "Sayyidul Istighfar",
                arabic: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ",
                translation: "O Allah, You are my Lord, none has the right to be worshipped except You, You created me and I am Your servant and I abide to Your covenant and promise as best I can, I take refuge in You from the evil of which I have committed. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sin except You.",
                reference: "Bukhari 6306",
                category: "forgiveness",
                times: 1
            },
            {
                id: 12,
                title: "Astaghfirullah",
                arabic: "أَسْتَغْفِرُ اللَّهَ",
                translation: "I seek forgiveness from Allah.",
                reference: "General",
                category: "forgiveness",
                times: 100
            },

            // Daily Duas
            {
                id: 13,
                title: "Before Eating",
                arabic: "بِسْمِ اللَّهِ",
                translation: "In the name of Allah.",
                reference: "Bukhari 5376",
                category: "daily",
                times: 1
            },
            {
                id: 14,
                title: "After Eating",
                arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ",
                translation: "All praise is for Allah who gave me this food and provided it for me, with no power or might from myself.",
                reference: "Abu Dawud 4023",
                category: "daily",
                times: 1
            },
            {
                id: 15,
                title: "Entering Home",
                arabic: "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا",
                translation: "In the name of Allah we enter, in the name of Allah we leave, and upon our Lord we place our trust.",
                reference: "Abu Dawud 5096",
                category: "daily",
                times: 1
            },
            {
                id: 16,
                title: "Leaving Home",
                arabic: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ",
                translation: "In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.",
                reference: "Abu Dawud 5095",
                category: "daily",
                times: 1
            },
            {
                id: 17,
                title: "Entering Mosque",
                arabic: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
                translation: "O Allah, open the gates of Your mercy for me.",
                reference: "Muslim 713",
                category: "daily",
                times: 1
            },
            {
                id: 18,
                title: "Leaving Mosque",
                arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ وَرَحْمَتِكَ",
                translation: "O Allah, I ask You of Your bounty and Your mercy.",
                reference: "Muslim 714",
                category: "daily",
                times: 1
            }
        ];

        this.filteredDuas = [...this.duas];
        this.hideLoadingSpinner();
        this.renderDuas();
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');

        searchInput.addEventListener('input', (e) => {
            this.currentSearch = e.target.value.toLowerCase();
            this.filterDuas();
        });

        searchBtn.addEventListener('click', () => {
            this.filterDuas();
        });

        // Category filters
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategory = e.target.dataset.category;
                this.filterDuas();
            });
        });

        // Quick action buttons
        document.getElementById('morningBtn').addEventListener('click', () => this.showCategoryDuas('morning'));
        document.getElementById('eveningBtn').addEventListener('click', () => this.showCategoryDuas('evening'));
        document.getElementById('protectionBtn').addEventListener('click', () => this.showCategoryDuas('protection'));
        document.getElementById('forgivenessBtn').addEventListener('click', () => this.showCategoryDuas('forgiveness'));
    }

    filterDuas() {
        this.filteredDuas = this.duas.filter(dua => {
            const matchesCategory = this.currentCategory === 'all' || dua.category === this.currentCategory;
            const matchesSearch = !this.currentSearch || 
                dua.title.toLowerCase().includes(this.currentSearch) ||
                dua.translation.toLowerCase().includes(this.currentSearch) ||
                dua.reference.toLowerCase().includes(this.currentSearch);
            
            return matchesCategory && matchesSearch;
        });

        this.renderDuas();
    }

    showCategoryDuas(category) {
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.currentCategory = category;
        this.currentSearch = '';
        document.getElementById('searchInput').value = '';
        this.filterDuas();
    }

    renderDuas() {
        const duaGrid = document.getElementById('duaGrid');
        
        if (this.filteredDuas.length === 0) {
            duaGrid.innerHTML = `
                <div class="empty-state">
                    <h3>No duas found</h3>
                    <p>Try adjusting your search or filter criteria.</p>
                </div>
            `;
            return;
        }

        duaGrid.innerHTML = this.filteredDuas.map(dua => this.createDuaCard(dua)).join('');
        
        // Add event listeners to new cards
        this.addCardEventListeners();
    }

    createDuaCard(dua) {
        const isFavorite = this.favorites.includes(dua.id);
        return `
            <div class="dua-card" data-dua-id="${dua.id}">
                <div class="dua-title">${dua.title}</div>
                <div class="dua-arabic">${dua.arabic}</div>
                <div class="dua-translation">${dua.translation}</div>
                <div class="dua-reference">Reference: ${dua.reference}</div>
                <div class="dua-actions">
                    <button class="action-btn-small favorite-btn ${isFavorite ? 'active' : ''}" 
                            onclick="duaApp.toggleFavorite(${dua.id})">
                        ${isFavorite ? '❤️' : '🤍'} Favorite
                    </button>
                    <button class="action-btn-small" onclick="duaApp.copyToClipboard('${dua.arabic}')">
                        📋 Copy Arabic
                    </button>
                    <button class="action-btn-small" onclick="duaApp.copyToClipboard('${dua.translation}')">
                        📋 Copy Translation
                    </button>
                </div>
            </div>
        `;
    }

    addCardEventListeners() {
        const cards = document.querySelectorAll('.dua-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('action-btn-small')) {
                    const duaId = parseInt(card.dataset.duaId);
                    const dua = this.duas.find(d => d.id === duaId);
                    this.showDuaDetails(dua);
                }
            });
        });
    }

    toggleFavorite(duaId) {
        const index = this.favorites.indexOf(duaId);
        if (index > -1) {
            this.favorites.splice(index, 1);
        } else {
            this.favorites.push(duaId);
        }
        
        localStorage.setItem('duaFavorites', JSON.stringify(this.favorites));
        this.renderDuas();
        this.renderFavorites();
    }

    renderFavorites() {
        const favoritesGrid = document.getElementById('favoritesGrid');
        const favoriteDuas = this.duas.filter(dua => this.favorites.includes(dua.id));
        
        if (favoriteDuas.length === 0) {
            favoritesGrid.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.6);">No favorite duas yet. Click the heart icon on any dua to add it to favorites.</p>';
            return;
        }

        favoritesGrid.innerHTML = favoriteDuas.map(dua => this.createDuaCard(dua)).join('');
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Text copied to clipboard!', 'success');
        }).catch(() => {
            this.showNotification('Failed to copy text', 'error');
        });
    }

    showDuaDetails(dua) {
        const modal = document.createElement('div');
        modal.className = 'dua-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${dua.title}</h2>
                    <button class="close-btn" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="dua-arabic">${dua.arabic}</div>
                    <div class="dua-translation">${dua.translation}</div>
                    <div class="dua-reference">Reference: ${dua.reference}</div>
                    <div class="dua-times">Recommended times: ${dua.times}</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .dua-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                animation: fadeIn 0.3s ease;
            }
            .modal-content {
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(20px);
                border-radius: 1.5rem;
                padding: 2rem;
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
            }
            .close-btn {
                background: none;
                border: none;
                color: white;
                font-size: 2rem;
                cursor: pointer;
                padding: 0;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.3s ease;
            }
            .close-btn:hover {
                background: rgba(255, 255, 255, 0.1);
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    hideLoadingSpinner() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.classList.add('hidden');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.duaApp = new DuaApp();
}); 