// ICS Calendar Manager - Main JavaScript Module
// Professional Arabic Calendar Management System

class ICSCalendarManager {
    constructor() {
        this.events = [];
        this.currentView = 'create';
        this.selectedEvents = new Set();
        this.filters = {
            dateRange: { start: null, end: null },
            type: 'all',
            status: 'all'
        };
        this.init();
    }

    init() {
        this.loadSampleData();
        this.bindEvents();
        this.setupAnimations();
        this.updatePreview();
    }

    // Sample Arabic calendar data based on provided ICS content
    loadSampleData() {
        this.events = [
            {
                uid: '20200525_7fr3u6nmlt1qa9b8inprcfj04o@google.com',
                dtstart: '2020-05-25',
                dtend: '2020-05-26',
                summary: 'عطلة عيد الفطر',
                description: 'عطلة رسمية',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            },
            {
                uid: '20200526_8gr4v7onmtest9b8inprcfj05p@google.com',
                dtstart: '2020-05-26',
                dtend: '2020-05-27',
                summary: 'يوم العيد الثاني',
                description: 'استمرار عطلة عيد الفطر',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            },
            {
                uid: '20200730_9hs5w8ponufub9b8inprcfj06q@google.com',
                dtstart: '2020-07-30',
                dtend: '2020-07-31',
                summary: 'عيد الأضحى',
                description: 'عطلة عيد الأضحى المبارك',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            },
            {
                uid: '20200823_6kp2z5qlmrsfb9b8inprcfj07r@google.com',
                dtstart: '2020-08-23',
                dtend: '2020-08-24',
                summary: 'رأس السنة الهجرية',
                description: 'عطلة رأس السنة الهجرية',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            },
            {
                uid: '20201118_3mn8y2jilopjb9b8inprcfj08s@google.com',
                dtstart: '2020-11-18',
                dtend: '2020-11-19',
                summary: 'عيد الجلوس',
                description: 'عيد الجلوس السلطاني',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            },
            {
                uid: '20201129_4no9z3kjmpskb9b8inprcfj09t@google.com',
                dtstart: '2020-11-29',
                dtend: '2020-11-30',
                summary: 'عيد الشكر',
                description: 'عطلة عيد الشكر الرسمية',
                status: 'CONFIRMED',
                transp: 'TRANSPARENT',
                created: '2024-05-28T12:52:02Z',
                modified: '2024-05-28T12:52:02Z',
                class: 'PUBLIC',
                sequence: 0,
                type: 'public_holiday'
            }
        ];
        this.saveToStorage();
    }

    // Generate unique ID for events
    generateUID() {
        const timestamp = new Date().getTime();
        const random = Math.random().toString(36).substring(2, 15);
        return `${timestamp}_${random}@icsmanager.com`;
    }

    // Format date for ICS format
    formatDateForICS(date) {
        return date.replace(/[-:]/g, '').split('T')[0];
    }

    // Generate timestamp for ICS
    generateTimestamp() {
        return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    }

    // Create ICS file content
    generateICS(events = this.events) {
        let icsContent = 'BEGIN:VCALENDAR\n';
        icsContent += 'VERSION:2.0\n';
        icsContent += 'PRODID:-//ICS Calendar Manager//Arabic Calendar//EN\n';
        icsContent += 'CALSCALE:GREGORIAN\n';
        icsContent += 'METHOD:PUBLISH\n';
        icsContent += 'X-WR-CALNAME:التقويم العربي\n';
        icsContent += 'X-WR-TIMEZONE:UTC\n';
        icsContent += 'X-WR-CALDESC:إدارة الأحداث والعطلات\n';

        events.forEach(event => {
            icsContent += 'BEGIN:VEVENT\n';
            icsContent += `UID:${event.uid}\n`;
            icsContent += `DTSTART;VALUE=DATE:${this.formatDateForICS(event.dtstart)}\n`;
            icsContent += `DTEND;VALUE=DATE:${this.formatDateForICS(event.dtend)}\n`;
            icsContent += `DTSTAMP:${this.generateTimestamp()}\n`;
            icsContent += `CREATED:${event.created}\n`;
            icsContent += `LAST-MODIFIED:${event.modified}\n`;
            icsContent += `SEQUENCE:${event.sequence}\n`;
            icsContent += `STATUS:${event.status}\n`;
            icsContent += `SUMMARY:${event.summary}\n`;
            icsContent += `DESCRIPTION:${event.description}\n`;
            icsContent += `CLASS:${event.class}\n`;
            icsContent += `TRANSP:${event.transp}\n`;
            icsContent += 'END:VEVENT\n';
        });

        icsContent += 'END:VCALENDAR';
        return icsContent;
    }

    // Parse ICS file content
    parseICS(icsContent) {
        const events = [];
        const lines = icsContent.split('\n');
        let currentEvent = null;

        lines.forEach(line => {
            line = line.trim();
            
            if (line === 'BEGIN:VEVENT') {
                currentEvent = {
                    uid: '',
                    dtstart: '',
                    dtend: '',
                    summary: '',
                    description: '',
                    status: 'CONFIRMED',
                    transp: 'TRANSPARENT',
                    created: this.generateTimestamp(),
                    modified: this.generateTimestamp(),
                    class: 'PUBLIC',
                    sequence: 0,
                    type: 'event'
                };
            } else if (line === 'END:VEVENT' && currentEvent) {
                events.push({...currentEvent});
                currentEvent = null;
            } else if (currentEvent) {
                const [key, ...valueParts] = line.split(':');
                const value = valueParts.join(':');
                
                switch (key) {
                    case 'UID':
                        currentEvent.uid = value;
                        break;
                    case 'DTSTART':
                        currentEvent.dtstart = this.parseICSDate(value);
                        break;
                    case 'DTEND':
                        currentEvent.dtend = this.parseICSDate(value);
                        break;
                    case 'SUMMARY':
                        currentEvent.summary = value;
                        break;
                    case 'DESCRIPTION':
                        currentEvent.description = value;
                        break;
                    case 'STATUS':
                        currentEvent.status = value;
                        break;
                    case 'TRANSP':
                        currentEvent.transp = value;
                        break;
                    case 'CLASS':
                        currentEvent.class = value;
                        break;
                    case 'SEQUENCE':
                        currentEvent.sequence = parseInt(value) || 0;
                        break;
                }
            }
        });

        return events;
    }

    // Parse ICS date format
    parseICSDate(icsDate) {
        if (icsDate.includes('VALUE=DATE:')) {
            return icsDate.split('VALUE=DATE:')[1];
        }
        return icsDate;
    }

    // Export ICS file
    exportICS(filename = 'calendar.ics', events = this.events) {
        const icsContent = this.generateICS(events);
        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        this.showNotification('تم تصدير الملف بنجاح', 'success');
    }

    // Import ICS file
    importICS(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedEvents = this.parseICS(e.target.result);
                this.events = [...this.events, ...importedEvents];
                this.saveToStorage();
                this.refreshView();
                this.showNotification(`تم استيراد ${importedEvents.length} حدث بنجاح`, 'success');
            } catch (error) {
                this.showNotification('خطأ في تحليل ملف ICS', 'error');
            }
        };
        reader.readAsText(file);
    }

    // Add new event
    addEvent(eventData) {
        const event = {
            uid: this.generateUID(),
            dtstart: eventData.dtstart,
            dtend: eventData.dtend,
            summary: eventData.summary,
            description: eventData.description || '',
            status: eventData.status || 'CONFIRMED',
            transp: eventData.transp || 'TRANSPARENT',
            created: this.generateTimestamp(),
            modified: this.generateTimestamp(),
            class: eventData.class || 'PUBLIC',
            sequence: 0,
            type: eventData.type || 'event'
        };

        this.events.push(event);
        this.saveToStorage();
        this.refreshView();
        this.showNotification('تم إضافة الحدث بنجاح', 'success');
    }

    // Update event
    updateEvent(uid, eventData) {
        const index = this.events.findIndex(e => e.uid === uid);
        if (index !== -1) {
            this.events[index] = { ...this.events[index], ...eventData, modified: this.generateTimestamp() };
            this.saveToStorage();
            this.refreshView();
            this.showNotification('تم تحديث الحدث بنجاح', 'success');
        }
    }

    // Delete event
    deleteEvent(uid) {
        this.events = this.events.filter(e => e.uid !== uid);
        this.saveToStorage();
        this.refreshView();
        this.showNotification('تم حذف الحدث بنجاح', 'success');
    }

    // Delete multiple events
    deleteSelectedEvents() {
        this.events = this.events.filter(e => !this.selectedEvents.has(e.uid));
        this.selectedEvents.clear();
        this.saveToStorage();
        this.refreshView();
        this.showNotification('تم حذف الأحداث المحددة بنجاح', 'success');
    }

    // Filter events
    filterEvents(filters) {
        let filtered = [...this.events];

        if (filters.dateRange.start && filters.dateRange.end) {
            filtered = filtered.filter(event => 
                event.dtstart >= filters.dateRange.start && 
                event.dtstart <= filters.dateRange.end
            );
        }

        if (filters.type !== 'all') {
            filtered = filtered.filter(event => event.type === filters.type);
        }

        if (filters.status !== 'all') {
            filtered = filtered.filter(event => event.status === filters.status);
        }

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(event => 
                event.summary.toLowerCase().includes(searchTerm) ||
                event.description.toLowerCase().includes(searchTerm)
            );
        }

        return filtered;
    }

    // Search events
    searchEvents(query) {
        const searchTerm = query.toLowerCase();
        return this.events.filter(event => 
            event.summary.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm)
        );
    }

    // Get statistics
    getStatistics() {
        const total = this.events.length;
        const confirmed = this.events.filter(e => e.status === 'CONFIRMED').length;
        const publicHolidays = this.events.filter(e => e.type === 'public_holiday').length;
        const upcoming = this.events.filter(e => e.dtstart >= new Date().toISOString().split('T')[0]).length;

        return { total, confirmed, publicHolidays, upcoming };
    }

    // Local storage operations
    saveToStorage() {
        localStorage.setItem('icsCalendarEvents', JSON.stringify(this.events));
    }

    loadFromStorage() {
        const stored = localStorage.getItem('icsCalendarEvents');
        if (stored) {
            this.events = JSON.parse(stored);
        }
    }

    // Clear all data
    clearAll() {
        this.events = [];
        this.selectedEvents.clear();
        localStorage.removeItem('icsCalendarEvents');
        this.refreshView();
        this.showNotification('تم مسح جميع البيانات', 'info');
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            type === 'warning' ? 'bg-yellow-500 text-black' :
            'bg-blue-500 text-white'
        }`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }

    // Bind DOM events
    bindEvents() {
        // Form submission
        const form = document.getElementById('eventForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit(e.target);
            });
        }

        // File import
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    this.importICS(e.target.files[0]);
                }
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportICS());
        }

        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }

        // Filter controls
        const filterType = document.getElementById('filterType');
        if (filterType) {
            filterType.addEventListener('change', (e) => {
                this.handleFilterChange('type', e.target.value);
            });
        }

        const filterStatus = document.getElementById('filterStatus');
        if (filterStatus) {
            filterStatus.addEventListener('change', (e) => {
                this.handleFilterChange('status', e.target.value);
            });
        }
    }

    // Handle form submission
    handleFormSubmit(form) {
        const formData = new FormData(form);
        const eventData = {
            dtstart: formData.get('dtstart'),
            dtend: formData.get('dtend'),
            summary: formData.get('summary'),
            description: formData.get('description'),
            status: formData.get('status'),
            transp: formData.get('transp'),
            type: formData.get('type')
        };

        if (this.validateEvent(eventData)) {
            this.addEvent(eventData);
            form.reset();
        }
    }

    // Validate event data
    validateEvent(eventData) {
        if (!eventData.summary || !eventData.dtstart || !eventData.dtend) {
            this.showNotification('الرجاء إكمال جميع الحقول المطلوبة', 'error');
            return false;
        }

        if (eventData.dtstart > eventData.dtend) {
            this.showNotification('تاريخ البدء يجب أن يكون قبل تاريخ الانتهاء', 'error');
            return false;
        }

        return true;
    }

    // Handle search
    handleSearch(query) {
        const filtered = this.searchEvents(query);
        this.renderEvents(filtered);
    }

    // Handle filter changes
    handleFilterChange(filterType, value) {
        this.filters[filterType] = value;
        const filtered = this.filterEvents(this.filters);
        this.renderEvents(filtered);
    }

    // Update preview
    updatePreview() {
        const preview = document.getElementById('icsPreview');
        if (preview) {
            preview.textContent = this.generateICS();
        }
    }

    // Refresh view
    refreshView() {
        this.updatePreview();
        this.renderEvents();
        this.updateStatistics();
    }

    // Render events
    renderEvents(events = this.events) {
        const container = document.getElementById('eventsContainer');
        if (!container) return;

        container.innerHTML = events.map(event => `
            <div class="bg-white rounded-lg shadow-md p-4 mb-4 hover:shadow-lg transition-shadow">
                <div class="flex items-center justify-between">
                    <div class="flex-1">
                        <h3 class="text-lg font-semibold text-gray-800">${event.summary}</h3>
                        <p class="text-gray-600 text-sm">${event.description}</p>
                        <div class="flex items-center mt-2 text-sm text-gray-500">
                            <span class="ml-2">${event.dtstart} - ${event.dtend}</span>
                            <span class="mr-2 px-2 py-1 bg-blue-100 text-blue-800 rounded">${event.status}</span>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button onclick="calendarManager.editEvent('${event.uid}')" class="text-blue-600 hover:text-blue-800">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>
                        <button onclick="calendarManager.deleteEvent('${event.uid}')" class="text-red-600 hover:text-red-800">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Update statistics
    updateStatistics() {
        const stats = this.getStatistics();
        const statsContainer = document.getElementById('statistics');
        if (statsContainer) {
            statsContainer.innerHTML = `
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="bg-white p-4 rounded-lg shadow text-center">
                        <div class="text-2xl font-bold text-blue-600">${stats.total}</div>
                        <div class="text-gray-600">إجمالي الأحداث</div>
                    </div>
                    <div class="bg-white p-4 rounded-lg shadow text-center">
                        <div class="text-2xl font-bold text-green-600">${stats.confirmed}</div>
                        <div class="text-gray-600">مؤكدة</div>
                    </div>
                    <div class="bg-white p-4 rounded-lg shadow text-center">
                        <div class="text-2xl font-bold text-yellow-600">${stats.publicHolidays}</div>
                        <div class="text-gray-600">عطلات رسمية</div>
                    </div>
                    <div class="bg-white p-4 rounded-lg shadow text-center">
                        <div class="text-2xl font-bold text-purple-600">${stats.upcoming}</div>
                        <div class="text-gray-600">قادمة</div>
                    </div>
                </div>
            `;
        }
    }

    // Setup animations
    setupAnimations() {
        // Initialize Anime.js animations
        if (typeof anime !== 'undefined') {
            // Animate form elements
            anime({
                targets: '.form-element',
                translateY: [20, 0],
                opacity: [0, 1],
                delay: anime.stagger(100),
                duration: 800,
                easing: 'easeOutExpo'
            });

            // Animate cards
            anime({
                targets: '.event-card',
                scale: [0.9, 1],
                opacity: [0, 1],
                delay: anime.stagger(50),
                duration: 600,
                easing: 'easeOutExpo'
            });
        }
    }

    // Edit event (placeholder for future implementation)
    editEvent(uid) {
        const event = this.events.find(e => e.uid === uid);
        if (event) {
            // Populate form with event data
            const form = document.getElementById('eventForm');
            if (form) {
                form.querySelector('[name="summary"]').value = event.summary;
                form.querySelector('[name="description"]').value = event.description;
                form.querySelector('[name="dtstart"]').value = event.dtstart;
                form.querySelector('[name="dtend"]').value = event.dtend;
                form.querySelector('[name="status"]').value = event.status;
                form.querySelector('[name="type"]').value = event.type;
                
                // Store editing UID
                form.dataset.editingUid = uid;
            }
            this.showNotification('جاري تحميل بيانات الحدث للتعديل', 'info');
        }
    }
}

// Initialize the calendar manager
let calendarManager;

document.addEventListener('DOMContentLoaded', () => {
    calendarManager = new ICSCalendarManager();
});

// Utility functions for global access
function exportCalendar() {
    calendarManager.exportICS();
}

function importCalendar() {
    document.getElementById('fileInput').click();
}

function clearAllEvents() {
    if (confirm('هل أنت متأكد من حذف جميع الأحداث؟')) {
        calendarManager.clearAll();
    }
}

function toggleView(view) {
    calendarManager.currentView = view;
    // Handle view switching logic here
}