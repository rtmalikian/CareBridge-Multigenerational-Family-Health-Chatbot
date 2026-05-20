// CareBridge - Main Frontend JavaScript
// Handles user interface interactions and API communication

class CareBridgeApp {
  constructor() {
    this.currentUser = null;
    this.currentView = 'dashboard';
    this.token = localStorage.getItem('token');
    this.apiBaseUrl = '/api';
    
    this.init();
  }
  
  init() {
    this.setupEventListeners();
    this.verifyAuth();
    this.loadView(this.currentView);
  }
  
  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.getAttribute('data-view');
        this.loadView(view);
      });
    });
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      this.logout();
    });
    
    // Health records
    document.getElementById('add-record-btn')?.addEventListener('click', () => {
      this.showModal('add-record-modal');
    });
    
    // Close modals
    document.querySelectorAll('.close').forEach(closeBtn => {
      closeBtn.addEventListener('click', () => {
        closeBtn.parentElement.parentElement.style.display = 'none';
      });
    });
    
    // Form submissions
    document.getElementById('add-record-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addHealthRecord();
    });
    
    document.getElementById('user-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.updateProfile();
    });
    
    document.getElementById('privacy-settings-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.updatePrivacySettings();
    });
  }
  
  async verifyAuth() {
    if (!this.token) {
      // Redirect to login page or show login form
      alert('Please log in to access CareBridge');
      // For now, we'll just show an alert, but in a real app you'd redirect
      return;
    }
    
    try {
      const response = await axios.get(`${this.apiBaseUrl}/auth/me`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      this.currentUser = response.data.user;
      this.updateUIWithUser();
    } catch (error) {
      console.error('Auth verification failed:', error);
      // Token might be invalid, redirect to login
      this.logout();
    }
  }
  
  updateUIWithUser() {
    if (this.currentUser) {
      document.getElementById('user-name').textContent = this.currentUser.profile.name || this.currentUser.username;
      
      // Set form values based on user data
      if (document.getElementById('profile-name')) {
        document.getElementById('profile-name').value = this.currentUser.profile.name || '';
        document.getElementById('profile-age').value = this.currentUser.profile.age || '';
        document.getElementById('profile-cultural').value = this.currentUser.profile.cultural_background || 'Other';
        document.getElementById('profile-language').value = this.currentUser.profile.language_preference || 'en';
      }
    }
  }
  
  loadView(view) {
    // Hide current view
    document.querySelector(`#${this.currentView}-view`).classList.remove('active');
    
    // Show new view
    document.querySelector(`#${view}-view`).classList.add('active');
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });
    document.querySelector(`.nav-link[data-view="${view}"]`).classList.add('active');
    
    this.currentView = view;
    
    // Load content for specific views
    switch(view) {
      case 'dashboard':
        this.loadDashboardContent();
        break;
      case 'health':
        this.loadHealthRecords();
        break;
      case 'family':
        this.loadFamilyMembers();
        break;
      case 'recommendations':
        this.loadRecommendations();
        break;
      case 'profile':
        // Profile content is static, no need to load
        break;
    }
  }
  
  async loadDashboardContent() {
    try {
      // Load health status summary
      const healthStatusEl = document.getElementById('health-status-summary');
      if (healthStatusEl) {
        healthStatusEl.innerHTML = `
          <div class="health-status-item">
            <strong>Status:</strong> Healthy
            <span class="status-indicator status-normal"></span>
          </div>
          <div class="health-status-item">
            <strong>Active Conditions:</strong> 0
          </div>
          <div class="health-status-item">
            <strong>Last Checkup:</strong> 2023-11-20
          </div>
        `;
      }
      
      // Load family health summary
      const familyHealthEl = document.getElementById('family-health-summary');
      if (familyHealthEl) {
        familyHealthEl.innerHTML = `
          <div class="family-member">
            <strong>Family Members:</strong> 3
          </div>
          <div class="family-member">
            <strong>Active Health Concerns:</strong> 2
          </div>
          <div class="family-member">
            <strong>Completed Appointments:</strong> 12 this month
          </div>
        `;
      }
      
      // Load appointments summary
      const appointmentsEl = document.getElementById('appointments-summary');
      if (appointmentsEl) {
        appointmentsEl.innerHTML = `
          <div class="appointment-item">
            <strong>Next Appointment:</strong> Dec 10, 2023
            <div>Prenatal checkup with Dr. Smith</div>
          </div>
          <div class="appointment-item">
            <strong>Upcoming:</strong> 1 appointment this week
          </div>
        `;
      }
      
      // Load recommendations summary
      const recommendationsEl = document.getElementById('recommendations-summary');
      if (recommendationsEl) {
        recommendationsEl.innerHTML = `
          <div class="recommendation-item">
            <strong>New Recommendations:</strong> 3
          </div>
          <div class="recommendation-item">
            <strong>High Priority:</strong> 1
          </div>
          <div class="recommendation-item">
            <strong>Completed:</strong> 5 of 8
          </div>
        `;
      }
    } catch (error) {
      console.error('Error loading dashboard content:', error);
    }
  }
  
  async loadHealthRecords() {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/health/user/${this.currentUser.id}`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      
      const recordsListEl = document.getElementById('health-records-list');
      if (recordsListEl) {
        if (response.data.records && response.data.records.length > 0) {
          let html = '<div class="health-records-grid">';
          response.data.records.forEach(record => {
            html += this.renderHealthRecordCard(record);
          });
          html += '</div>';
          recordsListEl.innerHTML = html;
        } else {
          recordsListEl.innerHTML = '<p>No health records found.</p>';
        }
      }
    } catch (error) {
      console.error('Error loading health records:', error);
      const recordsListEl = document.getElementById('health-records-list');
      if (recordsListEl) {
        recordsListEl.innerHTML = '<p>Error loading health records.</p>';
      }
    }
  }
  
  renderHealthRecordCard(record) {
    const title = this.escapeHtml(record.title || 'Untitled');
    const recordType = this.escapeHtml(record.recordType || 'N/A');
    const healthStatus = this.escapeHtml(record.data?.healthStatus || 'N/A');
    const description = record.description ? this.escapeHtml(record.description) : '';

    return `
      <div class="card">
        <div class="card-header">
          <h3>${title}</h3>
        </div>
        <div class="card-body">
          <p><strong>Type:</strong> ${recordType}</p>
          <p><strong>Status:</strong> ${healthStatus}</p>
          <p><strong>Created:</strong> ${new Date(record.createdAt).toLocaleDateString()}</p>
          ${description ? `<p>${description}</p>` : ''}
        </div>
      </div>
    `;
  }
  
  async loadFamilyMembers() {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/families/${this.currentUser.familyId}/members`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      
      const membersListEl = document.getElementById('family-members-list');
      if (membersListEl) {
        if (response.data.members && response.data.members.length > 0) {
          let html = '<div class="family-members-grid">';
          response.data.members.forEach(member => {
            html += this.renderFamilyMemberCard(member);
          });
          html += '</div>';
          membersListEl.innerHTML = html;
        } else {
          membersListEl.innerHTML = '<p>No family members found.</p>';
        }
      }
    } catch (error) {
      console.error('Error loading family members:', error);
      const membersListEl = document.getElementById('family-members-list');
      if (membersListEl) {
        membersListEl.innerHTML = '<p>Error loading family members.</p>';
      }
    }
  }
  
  renderFamilyMemberCard(member) {
    const name = this.escapeHtml(member.profile?.name || 'Unknown');
    const relationship = this.escapeHtml(member.relationship || 'N/A');
    const role = this.escapeHtml(member.role || 'N/A');
    const age = this.escapeHtml(member.profile?.age || 'N/A');
    const culturalBackground = this.escapeHtml(member.profile?.cultural_background || 'N/A');

    return `
      <div class="card">
        <div class="card-header">
          <h3>${name}</h3>
        </div>
        <div class="card-body">
          <p><strong>Relationship:</strong> ${relationship}</p>
          <p><strong>Role:</strong> ${role}</p>
          <p><strong>Age:</strong> ${age}</p>
          <p><strong>Cultural Background:</strong> ${culturalBackground}</p>
        </div>
      </div>
    `;
  }
  
  async loadRecommendations() {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/health/recommendations/${this.currentUser.id}`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      
      const recommendationsListEl = document.getElementById('recommendations-list');
      if (recommendationsListEl) {
        if (response.data.recommendations && response.data.recommendations.length > 0) {
          let html = '<div class="recommendations-list">';
          response.data.recommendations.forEach(rec => {
            html += this.renderRecommendationItem(rec);
          });
          html += '</div>';
          recommendationsListEl.innerHTML = html;
        } else {
          recommendationsListEl.innerHTML = '<p>No recommendations found.</p>';
        }
      }
    } catch (error) {
      console.error('Error loading recommendations:', error);
      const recommendationsListEl = document.getElementById('recommendations-list');
      if (recommendationsListEl) {
        recommendationsListEl.innerHTML = '<p>Error loading recommendations.</p>';
      }
    }
  }
  
  renderRecommendationItem(rec) {
    const priorityClass = rec.priority === 'high' ? 'recommendation-high' : 
                         rec.priority === 'medium' ? 'recommendation-medium' : 'recommendation-low';
    const title = this.escapeHtml(rec.title || 'Untitled');
    const type = this.escapeHtml(rec.type || 'N/A');
    const priority = this.escapeHtml(rec.priority || 'low');
    const content = this.escapeHtml(rec.content?.en || rec.content || '');
    
    return `
      <div class="card recommendation-item ${priorityClass}">
        <div class="card-header">
          <h3>${title}</h3>
        </div>
        <div class="card-body">
          <p><strong>Type:</strong> ${type}</p>
          <p><strong>Priority:</strong> ${priority}</p>
          <p><strong>Content:</strong> ${content}</p>
          <p><strong>Created:</strong> ${new Date(rec.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
    `;
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  
  async addHealthRecord() {
    const title = document.getElementById('record-title').value;
    const recordType = document.getElementById('record-type').value;
    const description = document.getElementById('record-description').value;
    const privacyLevel = document.getElementById('record-privacy').value;
    
    try {
      const response = await axios.post(`${this.apiBaseUrl}/health/record`, {
        userId: this.currentUser.id,
        familyId: this.currentUser.familyId,
        recordType,
        title,
        description,
        data: {
          healthStatus: 'normal'
        },
        privacyLevel
      }, {
        headers: { 
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      alert('Health record added successfully!');
      this.hideModal('add-record-modal');
      this.loadHealthRecords(); // Refresh the list
      
      // Reset form
      document.getElementById('add-record-form').reset();
    } catch (error) {
      console.error('Error adding health record:', error);
      alert('Error adding health record. Please try again.');
    }
  }
  
  async updateProfile() {
    const name = document.getElementById('profile-name').value;
    const age = document.getElementById('profile-age').value;
    const culturalBackground = document.getElementById('profile-cultural').value;
    const languagePreference = document.getElementById('profile-language').value;
    
    try {
      const response = await axios.put(`${this.apiBaseUrl}/auth/profile`, {
        profile: {
          name,
          age: parseInt(age),
          cultural_background: culturalBackground,
          language_preference: languagePreference
        }
      }, {
        headers: { 
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      alert('Profile updated successfully!');
      this.currentUser = response.data.user;
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    }
  }
  
  async updatePrivacySettings() {
    const sharedDevice = document.getElementById('shared-device').checked;
    const familyAccessLevel = document.getElementById('family-access-level').value;
    
    // Get selected sensitive topics
    const sensitiveTopicsSelect = document.getElementById('sensitive-topics');
    const sensitiveTopics = Array.from(sensitiveTopicsSelect.selectedOptions)
      .map(option => option.value);
    
    try {
      const response = await axios.put(`${this.apiBaseUrl}/auth/profile`, {
        profile: {
          privacy_settings: {
            shared_device: sharedDevice,
            family_access_level: familyAccessLevel,
            sensitive_topics: sensitiveTopics
          }
        }
      }, {
        headers: { 
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      alert('Privacy settings updated successfully!');
      this.currentUser = response.data.user;
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      alert('Error updating privacy settings. Please try again.');
    }
  }
  
  showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
  }
  
  hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
  }
  
  logout() {
    localStorage.removeItem('token');
    this.token = null;
    this.currentUser = null;
    alert('Logged out successfully');
    // In a real app, you'd redirect to login page
  }
}

// Initialize the app when the DOM is loaded
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    new CareBridgeApp();
  });
}

// Utility functions for cultural adaptation
class CulturalAdaptation {
  static translate(term, targetLanguage = 'en') {
    const translations = {
      'en': {
        'pregnancy': 'Pregnancy',
        'diabetes': 'Diabetes',
        'hypertension': 'Hypertension',
        'medication': 'Medication',
        'appointment': 'Appointment',
        'doctor': 'Doctor',
        'medicine': 'Medicine',
        'checkup': 'Checkup',
        'symptoms': 'Symptoms',
        'treatment': 'Treatment'
      },
      'ur': {
        'pregnancy': 'حمل',
        'diabetes': 'شугر',
        'hypertension': 'بلڈ پریشر',
        'medication': 'ادویات',
        'appointment': 'ملاقات',
        'doctor': 'ڈاکٹر',
        'medicine': 'دوا',
        'checkup': 'معائنہ',
        'symptoms': 'علامات',
        'treatment': 'علاج'
      },
      'hi': {
        'pregnancy': 'गर्भावस्था',
        'diabetes': 'मधुमेह',
        'hypertension': 'उच्च रक्तचाप',
        'medication': 'दवाइयाँ',
        'appointment': 'नियुक्ति',
        'doctor': 'डॉक्टर',
        'medicine': 'दवा',
        'checkup': 'जांच',
        'symptoms': 'लक्षण',
        'treatment': 'इलाज'
      }
    };
    
    if (translations[targetLanguage] && translations[targetLanguage][term]) {
      return translations[targetLanguage][term];
    }
    return term; // Return original if no translation found
  }
  
  static adaptMessage(message, culturalContext, targetAudience) {
    // This would be expanded in a real implementation
    // For now, just return the message as is
    return message;
  }
}

if (typeof module !== 'undefined') {
  module.exports = { CareBridgeApp, CulturalAdaptation };
}
