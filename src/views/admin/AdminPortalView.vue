<template>
  <div class="admin-app">

    <!-- ══════════════════════════════════════════════════════════════
         SECRET ADMIN LOGIN GATE (If not authenticated)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="!isAdminAuthenticated" class="admin-login-overlay">
      <div class="admin-login-card">
        <div class="admin-login-header">
          <div class="admin-badge-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="M9 12l2 2 4-4"/>
            </svg>
          </div>
          <h2>Admin Access Portal</h2>
          <p>Confidential management console for HomeSweet Platform administrators.</p>
        </div>

        <div class="admin-login-form">
          <p class="admin-gate-msg">
            {{ isVerifying ? 'Checking your account...' : 'Only named HomeSweet administrators can open this console. Sign in with your administrator account.' }}
          </p>
          <span v-if="pinError" class="error-msg" role="alert">{{ pinError }}</span>

          <div class="admin-login-actions">
            <button type="button" class="btn-cancel" @click="$router.push('/home')">Back to Home</button>
            <button type="button" class="btn-unlock" :disabled="isVerifying" @click="onGateAction">
              <span v-if="isVerifying">Checking...</span>
              <span v-else>{{ needsSignIn ? 'Sign in' : 'Check access' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
         AUTHENTICATED ADMIN PORTAL
    ══════════════════════════════════════════════════════════════ -->
    <div v-else class="admin-portal-layout">
      <div class="top-edge-patch" aria-hidden="true"></div>

      <!-- Top Header Bar matching mockups -->
      <header class="admin-top-bar">
        <div class="top-bar-left">
          <button class="brand-logo" @click="switchTab('verifications')">
            <div class="brand-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M4 18 L16 18" />
                <path d="M4 18 L4 12 L9 7 L16 14" />
                <path d="M12 18 L12 4 L16 4 L16 18 Z" />
                <path d="M12 14 L16 14" />
              </svg>
            </div>
            <span class="brand-name">HomeSweet</span>
          </button>
        </div>
        <div class="top-bar-right">
          <button class="exit-admin-btn" @click="handleLogoutAdmin" title="Lock Admin Session">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span>Exit Admin</span>
          </button>
          <button class="exit-admin-btn" @click="logOut(router)" title="Sign out of HomeSweet">
            <span>Log out</span>
          </button>
          <div class="admin-avatar-wrap">
            <img :src="adminUserAvatar" alt="Admin Avatar" class="admin-avatar" />
          </div>
        </div>
      </header>

      <div class="admin-main-body">

        <!-- ══════════════════════════════════════════════════════════════
             LEFT SIDEBAR
        ══════════════════════════════════════════════════════════════ -->
        <aside class="admin-sidebar">
          <h1 class="sidebar-heading">{{ sidebarTitle }}</h1>

          <div class="sidebar-section">
            <p class="section-label">Users</p>
            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'landlords' }" 
              @click="switchTab('landlords')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="10" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>
              </svg>
              <span>Landlords</span>
            </button>

            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'tenants' || activeTab === 'renters' }" 
              @click="switchTab('tenants')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span>Tenants</span>
            </button>
          </div>

          <div class="sidebar-section">
            <p class="section-label">Main Menu</p>
            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'dashboard' }" 
              @click="switchTab('dashboard')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/>
              </svg>
              <span>Dashboard</span>
            </button>

            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'verifications' }" 
              @click="switchTab('verifications')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <path d="M9 12l2 2 4-4"/>
              </svg>
              <span>Verifications</span>
              <span v-if="verificationKPIs.pending > 0" class="nav-badge-pill">{{ verificationKPIs.pending }}</span>
            </button>

            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'house' }" 
              @click="switchTab('house')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              <span>House</span>
            </button>

            <button 
              class="sidebar-nav-btn" 
              :class="{ active: activeTab === 'listing_checks' }" 
              @click="switchTab('listing_checks')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>
              </svg>
              <span>Listing checks</span>
            </button>
          </div>

          <div class="sidebar-section">
            <p class="section-label">Account &amp; Help</p>
            <button class="sidebar-nav-btn" :class="{ active: activeTab === 'help' }" @click="switchTab('help')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><circle cx="12" cy="17" r="1"/>
              </svg>
              <span>Help</span>
            </button>

            <button class="sidebar-nav-btn" :class="{ active: activeTab === 'security' }" @click="switchTab('security')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span>Security</span>
            </button>

            <button class="sidebar-nav-btn" :class="{ active: activeTab === 'account_status' }" @click="switchTab('account_status')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>Account Status</span>
            </button>
          </div>
        </aside>

        <!-- ══════════════════════════════════════════════════════════════
             MAIN CONTENT AREA
        ══════════════════════════════════════════════════════════════ -->
        <main class="admin-content-view">

          <!-- ─── TAB 1: DASHBOARD (Overview, Agreements, Metrics, Activity Logs) ─── -->
          <div v-if="activeTab === 'dashboard'" class="tab-pane dashboard-pane">
            <div class="pane-top-row">
              <div class="search-pill-container">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input v-model="dashboardSearch" type="text" placeholder="Search" class="search-pill-input" />
              </div>
            </div>

            <div class="dashboard-grid">
              <!-- Left Column: Agreements List matching mockup media_1788721171162.png -->
              <div class="agreements-column">
                <div 
                  v-for="agreement in filteredAgreements" 
                  :key="agreement.id" 
                  class="agreement-card"
                  @click="openAgreementPreview(agreement)"
                >
                  <div class="pdf-badge">
                    <span class="pdf-tag">PDF</span>
                  </div>
                  <div class="agreement-info">
                    <h4 class="agreement-title">{{ agreement.code }}</h4>
                    <p class="agreement-sub">Landlord: {{ agreement.landlord }}</p>
                    <p class="agreement-sub">Tenant: {{ agreement.tenant }}</p>
                    <span class="agreement-duration">{{ agreement.duration }}</span>
                  </div>
                  <div class="agreement-date">{{ agreement.date }}</div>
                </div>

                <div v-if="filteredAgreements.length === 0" class="empty-state-card">
                  <p>{{ dashboardSearch ? 'No agreements match your search.' : 'No agreements yet.' }}</p>
                </div>
              </div>

              <!-- Right Column: System Performance & Activity Logs -->
              <div class="metrics-column">
                <div class="metrics-section">
                  <h3 class="section-title">System Performance</h3>
                  <div class="metrics-grid">
                    <div v-for="metric in metrics" :key="metric.label" class="metric-card">
                      <div class="metric-header">
                        <span class="metric-label">{{ metric.label }}</span>
                      </div>
                      <div class="metric-value">{{ metric.value }}</div>
                    </div>
                  </div>
                </div>

                <!-- System Activity Logs matching mockup media_1788721171162.png -->
                <div class="logs-section">
                  <h3 class="section-title">Your actions this session</h3>
                  <div class="logs-table-container">
                    <table class="logs-table">
                      <tbody>
                        <tr v-for="(log, idx) in activityLogs" :key="idx">
                          <td class="log-time">[{{ log.time }}]</td>
                          <td class="log-action">{{ log.action }}</td>
                          <td class="log-unit">{{ log.unit }}</td>
                          <td class="log-id">ID: {{ log.id }}</td>
                        </tr>
                        <tr v-if="!activityLogs.length"><td class="log-action">Nothing yet.</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ─── TAB 2 & 3: MEMBER ACCOUNTS ─── -->
          <div v-else-if="activeTab === 'landlords' || activeTab === 'tenants' || activeTab === 'renters'" class="tab-pane">
            <div class="pane-top-row">
              <div class="search-pill-container">
                <input v-model="memberSearch" type="text" placeholder="Search name or email" class="search-pill-input" />
              </div>
            </div>
            <h2 class="sub-pane-title">{{ activeTab === 'landlords' ? 'Landlord accounts' : 'Tenant accounts' }} ({{ filteredMembers.length }})</h2>
            <p v-if="loadError" role="alert">{{ loadError }}</p>
            <div class="table-card-wrapper">
              <table class="verif-table">
                <thead><tr><th>Name</th><th>Email</th><th>Verification</th><th>Joined</th></tr></thead>
                <tbody>
                  <tr v-for="member in filteredMembers" :key="member.id" class="verif-table-row">
                    <td>{{ member.name }}</td>
                    <td>{{ member.email }}</td>
                    <td>{{ member.verification }}</td>
                    <td>{{ member.joined }}</td>
                  </tr>
                  <tr v-if="!filteredMembers.length"><td colspan="4">No accounts to show.</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- ─── TAB 4: HOUSE / PROPERTY LISTINGS ─── -->
          <div v-else-if="activeTab === 'house'" class="tab-pane">
            <div class="pane-top-row">
              <div class="search-pill-container">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input v-model="propertySearch" type="text" placeholder="Search property name or district..." class="search-pill-input" />
              </div>
            </div>

            <!-- Property Filter Toolbar (Section 8) -->
            <div class="property-filter-toolbar">
              <div class="filter-group">
                <label>Lease Period</label>
                <select v-model="propertyStatusFilter" class="filter-select">
                  <option value="all">All Periods</option>
                  <option value="Long-term">Long-term</option>
                  <option value="Short-term">Short-term</option>
                </select>
              </div>

              <div class="filter-group">
                <label>Property Type</label>
                <select v-model="propertyTypeFilter" class="filter-select">
                  <option value="all">All Types</option>
                  <option value="condo">Condo</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              <div class="filter-group">
                <label>District / Area</label>
                <select v-model="propertyLocationFilter" class="filter-select">
                  <option value="all">All Locations</option>
                  <option value="Chroy Chongva">Chroy Chongva</option>
                  <option value="BKK1">BKK1</option>
                  <option value="Sen Sok">Sen Sok</option>
                  <option value="Toul Kork">Toul Kork</option>
                  <option value="Chamkarmon">Chamkarmon</option>
                  <option value="Daun Penh">Daun Penh</option>
                </select>
              </div>

              <div class="filter-group">
                <label>Sort Order</label>
                <select v-model="propertySort" class="filter-select">
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="alpha">Alphabetical</option>
                </select>
              </div>

              <button 
                v-if="propertyStatusFilter !== 'all' || propertyTypeFilter !== 'all' || propertyLocationFilter !== 'all' || propertySearch.trim()" 
                type="button" 
                class="btn-clear-filters" 
                @click="clearPropertyFilters"
              >
                Reset Filters
              </button>
            </div>

            <div class="sub-pane-header-row">
              <h2 class="sub-pane-title">Property Listings ({{ filteredProperties.length }})</h2>
              <span class="results-count-text">Real listings first, then sample listings</span>
            </div>

            <!-- 3-Column Properties Grid matching mockup media_1788721279915.png -->
            <div v-if="filteredProperties.length > 0" class="properties-admin-grid">
              <div 
                v-for="prop in filteredProperties" 
                :key="prop.id" 
                class="property-admin-card"
              >
                <div class="prop-thumb-wrap">
                  <img :src="prop.images[0] || '/homesweet/c02ffd00-ccf6-448e-a21c-6202e14a9340.jpeg'" :alt="prop.name" class="prop-thumb-img" />
                  <span class="prop-type-badge">{{ prop.type || 'Residence' }}</span>
                </div>
                <div class="prop-details-box">
                  <div class="prop-header-line">
                    <span class="prop-loc-name">{{ prop.name }} &bull; {{ prop.location }}</span>
                    <span class="prop-price-tag">${{ prop.price }}/mo</span>
                  </div>
                  <div class="prop-specs-line">
                    <span>{{ prop.beds }} Beds &bull; {{ prop.baths }} Baths &bull; {{ prop.sqft }} m²</span>
                  </div>
                  <div class="prop-landlord-line">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    </svg>
                    <span>{{ isSampleListing(prop) ? 'Sample listing' : 'Landlord: ' + (prop.contactName || 'Name not provided') }}</span>
                  </div>
                  <div class="prop-card-actions">
                    <button class="btn-view-detail" @click="$router.push(`/property/${prop.id}`)">
                      View detail
                    </button>
                    <button v-if="!isSampleListing(prop) && prop.ownerId" class="btn-chat-icon" @click="$router.push({ path: '/chat', query: { landlordId: prop.ownerId, contact: prop.contactName || 'Landlord' } })" title="Message Landlord">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty Property Filter State -->
            <div v-else class="property-empty-state">
              <div class="empty-icon-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8C7E7E" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                </svg>
              </div>
              <h3>No properties match your filter criteria</h3>
              <p>Try adjusting your search terms, lease period, or location filters.</p>
              <button type="button" class="btn-primary-action" @click="clearPropertyFilters">Reset Filters</button>
            </div>
          </div>

          <!-- ─── TAB: IDENTITY VERIFICATIONS DASHBOARD (Section 6 & 7) ─── -->
          <div v-else-if="activeTab === 'verifications'" class="tab-pane verifications-pane">
            <div class="pane-top-row">
              <div class="search-pill-container">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input v-model="verificationSearch" type="text" placeholder="Search applicant name, email, or ID number..." class="search-pill-input" />
              </div>

              <div class="verif-quick-actions">
                <button class="btn-refresh-pill" @click="loadFirestoreData" title="Sync live submissions">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                  </svg>
                  <span>Sync Queue</span>
                </button>
              </div>
            </div>

            <!-- KPI Metric Summary Cards -->
            <div class="verif-kpi-grid">
              <div class="verif-kpi-card pending" @click="verificationStatusFilter = 'pending'">
                <div class="kpi-icon-bubble pending">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <div class="kpi-meta">
                  <span class="kpi-label">Pending Review</span>
                  <span class="kpi-value">{{ verificationKPIs.pending }}</span>
                </div>
              </div>

              <div class="verif-kpi-card approved" @click="verificationStatusFilter = 'approved'">
                <div class="kpi-icon-bubble approved">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <div class="kpi-meta">
                  <span class="kpi-label">Approved &amp; Verified</span>
                  <span class="kpi-value">{{ verificationKPIs.approved }}</span>
                </div>
              </div>

              <div class="verif-kpi-card rejected" @click="verificationStatusFilter = 'rejected'">
                <div class="kpi-icon-bubble rejected">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                </div>
                <div class="kpi-meta">
                  <span class="kpi-label">Rejected / Action Needed</span>
                  <span class="kpi-value">{{ verificationKPIs.rejected }}</span>
                </div>
              </div>

              <div class="verif-kpi-card total" @click="verificationStatusFilter = 'all'">
                <div class="kpi-icon-bubble total">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div class="kpi-meta">
                  <span class="kpi-label">Total Submissions</span>
                  <span class="kpi-value">{{ verificationKPIs.total }}</span>
                </div>
              </div>
            </div>

            <!-- Details are deleted 30 days after a decision -->
            <div v-if="expiredIdRequests.length" class="retention-banner" role="status">
              <span>{{ expiredIdRequests.length }} decided {{ expiredIdRequests.length === 1 ? 'request is' : 'requests are' }} past {{ ID_RETENTION_DAYS }} days. Their ID details should be deleted.</span>
              <button type="button" class="btn-reject-action" :disabled="isErasing" @click="deleteExpiredIdDetails">
                {{ isErasing ? 'Deleting…' : 'Delete their ID details' }}
              </button>
            </div>

            <!-- Filters Bar -->
            <div class="verif-controls-bar">
              <div class="verif-tabs">
                <button 
                  type="button" 
                  class="verif-tab-btn" 
                  :class="{ active: verificationStatusFilter === 'all' }" 
                  @click="verificationStatusFilter = 'all'"
                >
                  All ({{ verificationRequests.length }})
                </button>
                <button 
                  type="button" 
                  class="verif-tab-btn" 
                  :class="{ active: verificationStatusFilter === 'pending' }" 
                  @click="verificationStatusFilter = 'pending'"
                >
                  Pending ({{ verificationKPIs.pending }})
                </button>
                <button 
                  type="button" 
                  class="verif-tab-btn" 
                  :class="{ active: verificationStatusFilter === 'approved' }" 
                  @click="verificationStatusFilter = 'approved'"
                >
                  Approved ({{ verificationKPIs.approved }})
                </button>
                <button 
                  type="button" 
                  class="verif-tab-btn" 
                  :class="{ active: verificationStatusFilter === 'rejected' }" 
                  @click="verificationStatusFilter = 'rejected'"
                >
                  Rejected ({{ verificationKPIs.rejected }})
                </button>
              </div>

              <div class="verif-sort-wrap">
                <label>Sort:</label>
                <select v-model="verificationSort" class="verif-sort-select">
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            <!-- Verification Queue Table -->
            <div class="table-card-wrapper" v-if="filteredVerifications.length > 0">
              <table class="verif-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Document</th>
                    <th>Submitted</th>
                    <th>Biometrics</th>
                    <th>Review Status</th>
                    <th style="text-align: right;">Review Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in filteredVerifications" :key="item.id" class="verif-table-row">
                    <td>
                      <div class="applicant-cell">
                        <img v-if="item.userAvatar" :src="item.userAvatar" class="applicant-avatar" alt="User" />
                        <span v-else class="applicant-avatar avatar-initial" aria-hidden="true">{{ initialOf(item.userName) }}</span>
                        <div class="applicant-info">
                          <span class="applicant-name">{{ item.userName || 'Name not provided' }} <span v-if="item.sample" class="sample-tag">Sample</span></span>
                          <span class="applicant-email">{{ item.userEmail || 'Email not provided' }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="doc-cell">
                        <span class="doc-type">{{ item.idType || 'National ID' }}</span>
                        <span class="doc-id-num">{{ item.idNumber ? `ID: ${item.idNumber}` : 'ID not provided' }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="submitted-date">{{ formatDate(item.submittedAt) }}</span>
                    </td>
                    <td>
                      <div class="match-cell">
                        <span class="match-pill" :class="item.faceMatchScore >= 80 ? 'match-high' : 'match-low'">
                          {{ item.faceMatchScore != null ? `${item.faceMatchScore}% Match` : 'Not scored' }}
                        </span>
                        <span class="liveness-badge" :class="item.livenessPassed ? 'passed' : 'warning'">
                          {{ item.livenessPassed ? '✓ Liveness' : '⚠ Liveness' }}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span class="status-badge" :class="item.status">
                        {{ item.status === 'pending' ? '● Pending Review' : (item.status === 'approved' ? '✓ Verified' : '✕ Rejected') }}
                      </span>
                    </td>
                    <td style="text-align: right;">
                      <button type="button" class="btn-review-inspect" @click="openVerificationReview(item)">
                        Inspect &rarr;
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Empty State -->
            <div v-else class="verif-empty-state">
              <div class="empty-icon-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8C7E7E" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <path d="M9 12l2 2 4-4"/>
                </svg>
              </div>
              <h3>No verification dossiers found</h3>
              <p>No submissions match your current filter or search criteria.</p>
              <button type="button" class="btn-reset-filters" @click="verificationStatusFilter = 'all'; verificationSearch = ''">Clear Filters</button>
            </div>
          </div>

          <!-- ─── TAB 5: HELP / SUPPORT ─── -->
          <div v-else-if="activeTab === 'listing_checks'" class="tab-pane">
            <ListingChecksPanel />
          </div>

          <div v-else-if="activeTab === 'help'" class="tab-pane">
            <h2 class="sub-pane-title">Help &amp; Documentation</h2>
            <div class="static-card">
              <h3>Admin Quick Reference</h3>
              <p>Here you can review identity verification requests, record listing checks, read listing reports and see member accounts.</p>
              <div class="quick-links-list">
                <div class="quick-item">
                  <strong>Agreement Management:</strong> Click on any agreement card in the Dashboard to preview or print the official lease contract.
                </div>
                <div class="quick-item">
                  <strong>Secret Access:</strong> Press <code>Ctrl + Shift + A</code> on any screen or triple-click the HomeSweet logo to access this console.
                </div>
              </div>
            </div>
          </div>

          <!-- ─── TAB 6: SECURITY ─── -->
          <div v-else-if="activeTab === 'security'" class="tab-pane">
            <h2 class="sub-pane-title">Security &amp; Audit Logs</h2>
            <div class="static-card">
              <h3>Admin Session Security</h3>
              <p>Status: <span class="badge-active">Authenticated Master Session</span></p>
              <p>Access is checked against your signed-in account and re-checked by the Firestore and Storage rules on every request.</p>
              <button class="btn-secondary" @click="handleLogoutAdmin">Exit admin console</button>
              <button class="btn-secondary" style="margin-left: 8px" @click="logOut(router)">Log out</button>
            </div>
          </div>

          <!-- ─── TAB 7: ACCOUNT STATUS ─── -->
          <div v-else-if="activeTab === 'account_status'" class="tab-pane">
            <h2 class="sub-pane-title">Account Status</h2>
            <div class="static-card">
              <h3>Signed in</h3>
              <p>{{ signedInEmail || 'Not signed in' }}</p>
              <p>Identity verification is in {{ KYC_MODE }} mode.</p>
            </div>
          </div>

        </main>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
         MODAL 1: AGREEMENT PREVIEW (media_1788721182103.png)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="showAgreementModal" class="modal-backdrop" @click.self="showAgreementModal = false">
      <div class="modal-window preview-modal-window">
        <div class="modal-title-bar">
          <button class="modal-back-btn" @click="showAgreementModal = false" aria-label="Close modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h2>Agreement Preview</h2>
          <div class="agr-modal-actions-row" v-if="activeAgreement">
            <span class="status-badge" :class="activeAgreement.status">{{ activeAgreement.status }}</span>
            <button 
              v-if="activeAgreement.status !== 'active' && activeAgreement.status !== 'completed'"
              type="button" 
              class="btn-activate-agr" 
              @click="transitionAgreementStatus(activeAgreement, 'active')"
            >
              Activate Lease
            </button>
            <button 
              v-if="activeAgreement.status === 'active'"
              type="button" 
              class="btn-complete-agr" 
              @click="transitionAgreementStatus(activeAgreement, 'completed')"
            >
              Mark Completed
            </button>
          </div>
          <button class="btn-print" @click="downloadContractPDF">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
            </svg>
            Print / Save
          </button>
        </div>

        <div class="contract-doc" id="agreement-preview-doc" v-if="activeAgreement">
          <div class="contract-body">
            <h3 class="contract-heading">Agreement summary</h3>
            <p class="contract-intro">This is a record of terms, not a signed contract.</p>
            <ol class="contract-terms">
              <li><strong>Landlord:</strong> {{ activeAgreement.landlord }}</li>
              <li><strong>Tenant:</strong> {{ activeAgreement.tenant }}</li>
              <li><strong>Property:</strong> {{ activeAgreement.propertyName || 'Not provided' }}</li>
              <li><strong>Start date:</strong> {{ activeAgreement.startDate || 'Not provided' }}</li>
              <li><strong>End date:</strong> {{ activeAgreement.endDate || 'Not provided' }}</li>
              <li><strong>Monthly rent:</strong> {{ activeAgreement.monthlyRent != null ? '$' + activeAgreement.monthlyRent : 'Not provided' }}</li>
              <li><strong>Security deposit:</strong> {{ activeAgreement.depositAmount != null ? '$' + activeAgreement.depositAmount : 'Not provided' }}</li>
            </ol>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showVerificationModal && selectedVerification" class="modal-backdrop" @click.self="showVerificationModal = false">
      <div class="modal-window verif-dossier-window">
        <div class="upload-modal-header">
          <div class="dossier-header-title">
            <h2 class="upload-modal-title">Verification Dossier</h2>
            <span class="status-badge" :class="selectedVerification.status">
              {{ selectedVerification.status === 'pending' ? 'Pending Review' : (selectedVerification.status === 'approved' ? 'Verified' : 'Rejected') }}
            </span>
          </div>
          <button class="btn-close-x" @click="showVerificationModal = false">✕</button>
        </div>

        <div class="dossier-body">
          <!-- Left Column: Applicant Meta & Audit -->
          <div class="dossier-left-col">
            <div class="dossier-user-card">
              <img v-if="selectedVerification.userAvatar" :src="selectedVerification.userAvatar" class="dossier-avatar" alt="Avatar" />
              <span v-else class="dossier-avatar avatar-initial" aria-hidden="true">{{ initialOf(selectedVerification.userName) }}</span>
              <div class="dossier-user-info">
                <h3 class="dossier-user-name">{{ selectedVerification.userName || 'Name not provided' }} <span v-if="selectedVerification.sample" class="sample-tag">Sample</span></h3>
                <span class="dossier-user-email">{{ selectedVerification.userEmail || 'Email not provided' }}</span>
                <span v-if="selectedVerification.phone" class="dossier-user-phone">{{ selectedVerification.phone }}</span>
              </div>
            </div>

            <p v-if="selectedVerification.idDetailsDeletedAt" class="retention-note">
              ID details were deleted on {{ formatDate(selectedVerification.idDetailsDeletedAt) }}. Only the decision is kept.
            </p>
            <div class="dossier-meta-section">
              <h4 class="meta-section-title">Application Metadata</h4>
              <div class="meta-data-row">
                <span class="meta-data-label">Document Type:</span>
                <span class="meta-data-val">{{ selectedVerification.idType || 'National ID Card' }}</span>
              </div>
              <div class="meta-data-row">
                <span class="meta-data-label">Document ID Number:</span>
                <span class="meta-data-val font-mono">{{ selectedVerification.idNumber || 'Not provided' }}<template v-if="selectedVerification.idNumber && selectedVerification.kycMode === 'test'"> (demo, test mode)</template></span>
              </div>
              <div class="meta-data-row">
                <span class="meta-data-label">Submitted Timestamp:</span>
                <span class="meta-data-val">{{ formatDate(selectedVerification.submittedAt) }}</span>
              </div>
            </div>

            <!-- Audit Trail Box -->
            <div class="dossier-audit-box">
              <h4 class="meta-section-title">Review &amp; Audit Trail</h4>
              <div class="meta-data-row" v-if="selectedVerification.reviewedBy">
                <span class="meta-data-label">Reviewed By:</span>
                <span class="meta-data-val">{{ selectedVerification.reviewedBy }}</span>
              </div>
              <div class="meta-data-row" v-if="selectedVerification.reviewedAt">
                <span class="meta-data-label">Reviewed Date:</span>
                <span class="meta-data-val">{{ formatDate(selectedVerification.reviewedAt) }}</span>
              </div>
              <div class="rejection-reason-box" v-if="selectedVerification.rejectionReason">
                <span class="rejection-reason-title">Rejection Reason:</span>
                <p class="rejection-reason-text">{{ selectedVerification.rejectionReason }}</p>
              </div>
            </div>
          </div>

          <!-- Right Column: Documents & Biometric Comparison -->
          <div class="dossier-right-col">
            <h4 class="meta-section-title">Submitted Identity Documents</h4>
            
            <div class="doc-media-grid">
              <!-- ID Document Preview -->
              <div class="doc-media-card">
                <div class="doc-media-header">
                  <span>National ID / Passport Scan</span>
                  <a v-if="selectedVerification.idPreviewUrl" :href="selectedVerification.idPreviewUrl" target="_blank" class="link-open-full">View Full</a>
                </div>
                <div class="doc-media-img-wrap">
                  <img v-if="selectedVerification.idPreviewUrl" :src="selectedVerification.idPreviewUrl" alt="ID Scan" class="doc-media-img" />
                  <span v-else class="doc-media-empty">No image stored</span>
                </div>
              </div>

              <!-- Selfie / Face Match -->
              <div class="doc-media-card">
                <div class="doc-media-header">
                  <span>Biometric Selfie Capture</span>
                  <span class="score-pill">{{ selectedVerification.faceMatchScore != null ? `${selectedVerification.faceMatchScore}% Match` : 'Not Auto-Scored' }}</span>
                </div>
                <div class="doc-media-img-wrap">
                  <img v-if="selectedVerification.selfieUrl" :src="selectedVerification.selfieUrl" alt="Selfie" class="doc-media-img" />
                  <span v-else class="doc-media-empty">No image stored</span>
                </div>
              </div>
            </div>

            <!-- AI Biometric Analysis Scorecard -->
            <div class="ai-scorecard">
              <div class="scorecard-item">
                <span class="score-lbl">Face Match Confidence</span>
                <span
                  class="score-stat"
                  :class="selectedVerification.faceMatchScore == null ? 'text-muted' : (selectedVerification.faceMatchScore >= 70 ? 'text-success' : 'text-warning')"
                >{{ selectedVerification.faceMatchScore != null ? `${selectedVerification.faceMatchScore}%` : 'Not auto-scored — manual override used' }}</span>
              </div>
              <div class="scorecard-item">
                <span class="score-lbl">Interactive Liveness</span>
                <span class="score-stat" :class="selectedVerification.livenessPassed === true ? 'text-success' : 'text-warning'">{{ livenessLabel(selectedVerification) }}</span>
              </div>
              <div class="scorecard-item">
                <span class="score-lbl">Document Review</span>
                <span class="score-stat text-muted">{{ selectedVerification.status === 'pending' ? 'Awaiting review' : 'Reviewed by an admin' }}</span>
              </div>
            </div>

            <!-- Verification Methodology & Limitations (collapsible so it doesn't
                 push the approve/reject actions off-screen on every review) -->
            <div class="verification-methodology-box" :class="{ expanded: showMethodologyInfo }">
              <button type="button" class="methodology-toggle" @click="showMethodologyInfo = !showMethodologyInfo">
                <span>How This Verification Works</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="methodology-chevron"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div v-if="showMethodologyInfo" class="methodology-details">
                <ul>
                  <li><strong>Facial Match:</strong> a descriptor-distance comparison between the submitted ID photo and the live selfie (on-device, via face-api.js) — not a lookup against any external database.</li>
                  <li><strong>Liveness:</strong> an interactive head-turn challenge, intended to catch a static photo or screen replay.</li>
                  <li><strong>Document Review:</strong> ID photos and selfies are not stored, so an admin sees only the details above. There is no automated document legitimacy check.</li>
                </ul>
                <p class="methodology-limitation">Cambodia has no open government ID-verification API available to third parties. HomeSweet combines client-side biometrics with human admin review — the standard approach for private marketplaces operating in this environment.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Dossier Footer Actions -->
        <div class="upload-modal-actions dossier-actions">
          <button type="button" class="btn-cancel" @click="showVerificationModal = false">Close</button>
          
          <!-- Delete the ID details early (the decision itself is kept) -->
          <button
            v-if="!selectedVerification.sample && !selectedVerification.idDetailsDeletedAt && selectedVerification.status !== 'pending'"
            type="button"
            class="btn-reject-action"
            :disabled="isErasing"
            @click="confirmingErase ? deleteIdDetails(selectedVerification) : (confirmingErase = true)"
          >
            {{ isErasing ? 'Deleting…' : (confirmingErase ? 'Click again to delete' : 'Delete ID details') }}
          </button>

          <!-- Rejection / Resubmission action -->
          <button 
            type="button" 
            class="btn-reject-action" 
            @click="promptRejectVerification(selectedVerification)"
            :disabled="isProcessingReview"
          >
            {{ selectedVerification.status === 'rejected' ? 'Update Rejection Reason' : 'Reject / Request Resubmit' }}
          </button>

          <!-- Approval action -->
          <button 
            type="button" 
            class="btn-approve-action" 
            @click="approveVerification(selectedVerification)"
            :disabled="isProcessingReview || selectedVerification.status === 'approved'"
          >
            <span v-if="isProcessingReview">Processing...</span>
            <span v-else-if="selectedVerification.status === 'approved'">✓ Already Verified</span>
            <span v-else>Approve &amp; Grant Verified Badge</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
         MODAL 5: REJECTION REASON MODAL
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="showRejectDialog" class="modal-backdrop" @click.self="showRejectDialog = false">
      <div class="modal-window reject-dialog-window">
        <div class="upload-modal-header">
          <h2 class="upload-modal-title">Reject Verification Request</h2>
          <button class="btn-close-x" @click="showRejectDialog = false">✕</button>
        </div>

        <div class="reject-dialog-body">
          <p class="reject-dialog-subtitle">
            Provide a clear explanation for rejecting <strong>{{ selectedVerification?.userName || 'this applicant' }}</strong>'s submission. The applicant will see this feedback and can resubmit with corrected documents.
          </p>

          <div class="quick-reason-pills">
            <button type="button" class="reason-pill" @click="rejectionReasonInput = 'ID document photo is blurry, unreadable, or missing key fields.'">
              Blurry Document
            </button>
            <button type="button" class="reason-pill" @click="rejectionReasonInput = 'Selfie image did not match the photo on the identity card.'">
              Face Mismatch
            </button>
            <button type="button" class="reason-pill" @click="rejectionReasonInput = 'Identity document has expired or is invalid.'">
              Expired ID
            </button>
          </div>

          <label class="form-input-lbl">Detailed Reason for Rejection:</label>
          <textarea 
            v-model="rejectionReasonInput" 
            rows="4" 
            placeholder="Explain why the document was rejected and what the user needs to do to get approved..."
            class="reject-reason-textarea"
          ></textarea>
        </div>

        <div class="upload-modal-actions">
          <button type="button" class="btn-cancel" @click="showRejectDialog = false">Cancel</button>
          <button 
            type="button" 
            class="btn-confirm-reject" 
            @click="confirmRejection" 
            :disabled="!rejectionReasonInput.trim() || isProcessingReview"
          >
            {{ isProcessingReview ? 'Saving...' : 'Confirm Rejection' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast message -->
    <div v-if="toast.visible" class="admin-toast" :class="toast.type">
      {{ toast.message }}
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { properties } from '../../store.js'
import { db, auth } from '../../firebase.js'
import { collection, collectionGroup, getDocs, doc, setDoc, updateDoc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { logOut } from '../../services/session'
import ListingChecksPanel from '../../components/admin/ListingChecksPanel.vue'
import { DEMO_DATA } from '../../config/demo'
import { KYC_MODE } from '../../config/legal'
import { isSampleListing } from '../../services/trustScore'
import { normalizeListing } from '../../services/listingLookup'
import { reviewableRequest, livenessLabel } from '../../services/verification'
import { isIdDetailsExpired, idErasePatch } from '../../services/retention'
import { ID_RETENTION_DAYS } from '../../config/legal'
import { INITIAL_AGREEMENTS, canTransitionAgreement } from '../../services/agreementService'

const router = useRouter()
const route = useRoute()

// Authentication & Session State
const isAdminAuthenticated = ref(false)
const needsSignIn = ref(true)
const pinError = ref('')
const isVerifying = ref(false)
const adminUserAvatar = ref('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80')

// Navigation State
const activeTab = ref('verifications')

// Modals
const showAgreementModal = ref(false)
const activeAgreement = ref(null)
const showVerificationModal = ref(false)
const showMethodologyInfo = ref(false)
const showRejectDialog = ref(false)
const selectedVerification = ref(null)
const rejectionReasonInput = ref('')
const isProcessingReview = ref(false)


// Search & Property Filters (Section 8)
const dashboardSearch = ref('')
const propertySearch = ref('')
const propertyStatusFilter = ref('all')
const propertyTypeFilter = ref('all')
const propertyLocationFilter = ref('all')
const propertySort = ref('newest')

// Verification State & Filters (Section 6 & 7)
const verificationSearch = ref('')
const verificationStatusFilter = ref('all')
const verificationSort = ref('newest')
// Made-up requests for local demos only (VUE_APP_DEMO_DATA=on). They are labelled "Sample" and never saved.
const SAMPLE_VERIFICATIONS = [
  {
    id: 'VR-2026-001',
    userId: 'user_sophia_01',
    userName: 'Sophia Chea',
    userEmail: 'sophia.chea@example.com',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80',
    phone: '+855 12 345 678',
    idType: 'National ID',
    idNumber: '0102938475',
    idPreviewUrl: '/examples/id_good.png',
    selfieUrl: '/examples/selfie_good.png',
    faceMatchScore: 98.4,
    livenessPassed: true,
    status: 'pending',
    submittedAt: '2026-09-06T14:30:00Z',
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: ''
  },
  {
    id: 'VR-2026-002',
    userId: 'user_dara_02',
    userName: 'Dara Sok',
    userEmail: 'dara.sok@example.com',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
    phone: '+855 16 889 900',
    idType: 'National ID',
    idNumber: '0203847561',
    idPreviewUrl: '/examples/id_good.png',
    selfieUrl: '/examples/selfie_good.png',
    faceMatchScore: 99.1,
    livenessPassed: true,
    status: 'approved',
    submittedAt: '2026-09-05T09:15:00Z',
    reviewedAt: '2026-09-05T10:00:00Z',
    reviewedBy: 'SuperAdmin',
    rejectionReason: ''
  },
  {
    id: 'VR-2026-003',
    userId: 'user_alex_03',
    userName: 'Alexandre Meyer',
    userEmail: 'alex.meyer@example.com',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80',
    phone: '+855 77 112 233',
    idType: 'Passport',
    idNumber: 'FR8947261',
    idPreviewUrl: '/examples/id_bad.png',
    selfieUrl: '/examples/selfie_bad.png',
    faceMatchScore: 61.2,
    livenessPassed: false,
    status: 'rejected',
    submittedAt: '2026-09-04T16:45:00Z',
    reviewedAt: '2026-09-04T17:10:00Z',
    reviewedBy: 'SuperAdmin',
    rejectionReason: 'ID photo is severely blurred and unreadable. Please submit a well-lit scan.'
  }
]
const verificationRequests = ref(DEMO_DATA ? SAMPLE_VERIFICATIONS.map(v => ({ ...v, sample: true })) : [])

const initialOf = name => (name || '?').trim().charAt(0).toUpperCase()

// Toast Notification
const toast = ref({
  visible: false,
  message: '',
  type: 'success'
})

function showToast(msg, type = 'success') {
  toast.value = { visible: true, message: msg, type }
  setTimeout(() => { toast.value.visible = false }, 3500)
}

// Sidebar Title computed
const sidebarTitle = computed(() => {
  if (activeTab.value === 'landlords') return 'Landlords'
  if (activeTab.value === 'tenants' || activeTab.value === 'renters') return 'Tenants'
  return 'Admin'
})

// Data: real records. Made-up ones appear only in demo mode.
const members = ref([])
const memberSearch = ref('')
const liveListings = ref([])
const paymentCount = ref(0)
const loadError = ref('')
const signedInEmail = ref('')

const metrics = computed(() => [
  { label: 'Landlords', value: members.value.filter(m => m.role === 'landlord').length },
  { label: 'Tenants', value: members.value.filter(m => m.role === 'resident').length },
  { label: 'Demo payments', value: paymentCount.value },
  { label: 'Real listings', value: liveListings.value.length }
])

const filteredMembers = computed(() => {
  const role = activeTab.value === 'landlords' ? 'landlord' : 'resident'
  const q = memberSearch.value.trim().toLowerCase()
  return members.value.filter(m => m.role === role && (!q || `${m.name} ${m.email}`.toLowerCase().includes(q)))
})

const activityLogs = ref([])

const toAgreementCard = a => ({
  ...a,
  landlord: a.landlordName || a.landlord || 'Not provided',
  tenant: a.tenantName || a.tenant || 'Not provided',
  duration: a.leaseDuration || a.duration || 'Not provided',
  date: a.startDate || a.date || ''
})
const agreements = ref(DEMO_DATA ? INITIAL_AGREEMENTS.map(a => ({ ...toAgreementCard(a), sample: true })) : [])

function transitionAgreementStatus(agreement, newStatus) {
  if (!agreement) return
  if (!canTransitionAgreement(agreement.status, newStatus)) {
    showToast(`Invalid transition from ${agreement.status} to ${newStatus}`, 'error')
    return
  }
  const updatedAt = new Date().toISOString()
  const apply = () => {
    agreement.status = newStatus
    agreement.updatedAt = updatedAt
    showToast(`Agreement ${agreement.code} status updated to ${newStatus.toUpperCase()}`)
  }
  if (agreement.sample) return apply()
  updateDoc(doc(db, 'agreements', agreement.id), { status: newStatus, updatedAt })
    .then(apply)
    .catch(err => {
      console.warn('Agreement not updated:', err.code || err.message)
      showToast('The change was not saved.', 'error')
    })
}

// Filtered Lists
const filteredAgreements = computed(() => {
  if (!dashboardSearch.value.trim()) return agreements.value
  const q = dashboardSearch.value.toLowerCase()
  return agreements.value.filter(a => 
    a.code.toLowerCase().includes(q) || 
    a.landlord.toLowerCase().includes(q) || 
    a.tenant.toLowerCase().includes(q)
  )
})

// Property filtering with full criteria (Section 8)
const filteredProperties = computed(() => {
  let list = [...liveListings.value, ...properties.value.filter(isSampleListing)]

  // Text search
  if (propertySearch.value.trim()) {
    const q = propertySearch.value.toLowerCase()
    list = list.filter(p => 
      (p.name && p.name.toLowerCase().includes(q)) || 
      (p.location && p.location.toLowerCase().includes(q))
    )
  }

  // Status / Period filter
  if (propertyStatusFilter.value !== 'all') {
    list = list.filter(p => p.period && p.period.toLowerCase().includes(propertyStatusFilter.value.toLowerCase()))
  }

  // Type filter
  if (propertyTypeFilter.value !== 'all') {
    list = list.filter(p => p.type && p.type.toLowerCase() === propertyTypeFilter.value.toLowerCase())
  }

  // Location filter
  if (propertyLocationFilter.value !== 'all') {
    list = list.filter(p => p.location && p.location.toLowerCase().includes(propertyLocationFilter.value.toLowerCase()))
  }

  // Sort
  if (propertySort.value === 'price_asc') {
    list.sort((a, b) => a.price - b.price)
  } else if (propertySort.value === 'price_desc') {
    list.sort((a, b) => b.price - a.price)
  } else if (propertySort.value === 'alpha') {
    list.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
  }

  return list
})

function clearPropertyFilters() {
  propertySearch.value = ''
  propertyStatusFilter.value = 'all'
  propertyTypeFilter.value = 'all'
  propertyLocationFilter.value = 'all'
  propertySort.value = 'newest'
}

// Verification Computeds & Review Actions (Section 6 & 7)
const verificationKPIs = computed(() => {
  const pending = verificationRequests.value.filter(v => v.status === 'pending').length
  const approved = verificationRequests.value.filter(v => v.status === 'approved').length
  const rejected = verificationRequests.value.filter(v => v.status === 'rejected').length
  const total = verificationRequests.value.length
  return { pending, approved, rejected, total }
})

const filteredVerifications = computed(() => {
  let list = [...verificationRequests.value]

  // Status filter
  if (verificationStatusFilter.value !== 'all') {
    list = list.filter(v => v.status === verificationStatusFilter.value)
  }

  // Search filter
  if (verificationSearch.value.trim()) {
    const q = verificationSearch.value.toLowerCase()
    list = list.filter(v => 
      (v.userName && v.userName.toLowerCase().includes(q)) ||
      (v.userEmail && v.userEmail.toLowerCase().includes(q)) ||
      (v.idNumber && v.idNumber.toLowerCase().includes(q))
    )
  }

  // Sort
  list.sort((a, b) => {
    const timeA = new Date(a.submittedAt || 0).getTime()
    const timeB = new Date(b.submittedAt || 0).getTime()
    return verificationSort.value === 'oldest' ? timeA - timeB : timeB - timeA
  })

  return list
})

// ID details are erased 30 days after a decision; an admin can also erase them earlier.
const isErasing = ref(false)
const confirmingErase = ref(false)
const expiredIdRequests = computed(() => verificationRequests.value.filter(v => isIdDetailsExpired(v)))

function applyErased(item, patch) {
  Object.assign(item, patch)
  activityLogs.value.unshift({
    time: new Date().toLocaleTimeString(),
    action: 'ID_details_deleted',
    unit: item.id,
    id: String(activityLogs.value.length + 1).padStart(3, '0')
  })
}

async function deleteIdDetails(item) {
  if (isErasing.value || item.sample) return
  isErasing.value = true
  try {
    const patch = idErasePatch()
    await updateDoc(doc(db, 'verification_requests', item.id), patch)
    applyErased(item, patch)
    showToast('ID details deleted. The decision is kept.')
  } catch (err) {
    console.warn('ID details not deleted:', err.code || err.message)
    showToast('The ID details were not deleted. Please try again.', 'error')
  } finally {
    isErasing.value = false
    confirmingErase.value = false
  }
}

async function deleteExpiredIdDetails() {
  if (isErasing.value) return
  isErasing.value = true
  let done = 0
  try {
    for (const item of [...expiredIdRequests.value]) {
      const patch = idErasePatch()
      await updateDoc(doc(db, 'verification_requests', item.id), patch)
      applyErased(item, patch)
      done++
    }
    showToast(`Deleted the ID details of ${done} request${done === 1 ? '' : 's'}.`)
  } catch (err) {
    console.warn('Expired ID details not all deleted:', err.code || err.message)
    showToast(`Deleted ${done}, then stopped because of an error.`, 'error')
  } finally {
    isErasing.value = false
  }
}

function openVerificationReview(item) {
  confirmingErase.value = false
  selectedVerification.value = item
  showMethodologyInfo.value = false
  showVerificationModal.value = true
}

async function approveVerification(item) {
  if (item.status === 'approved') return
  isProcessingReview.value = true
  item.status = 'approved'
  item.reviewedAt = new Date().toISOString()
  item.reviewedBy = auth.currentUser?.email || 'SuperAdmin'
  item.rejectionReason = ''

  try {
    if (!item.sample) {
      await updateDoc(doc(db, 'verification_requests', item.id), {
        status: 'approved',
        reviewedAt: item.reviewedAt,
        reviewedBy: item.reviewedBy,
        rejectionReason: ''
      })
    }
    if (item.userId && !item.sample) {
      await setDoc(doc(db, 'users', item.userId), {
        verificationStatus: 'verified',
        verifiedAt: item.reviewedAt
      }, { merge: true })
    }
    activityLogs.value.unshift({
      time: new Date().toLocaleTimeString(),
      action: 'Verification_approved',
      unit: item.userName,
      id: String(activityLogs.value.length + 1).padStart(3, '0')
    })
    showToast(`Verification for ${item.userName} approved successfully!`)
  } catch (err) {
    console.warn('Notice updating approved verification:', err)
    showToast(`Verification for ${item.userName} approved!`)
  } finally {
    isProcessingReview.value = false
    showVerificationModal.value = false
  }
}

function promptRejectVerification(item) {
  selectedVerification.value = item
  rejectionReasonInput.value = item.rejectionReason || ''
  showRejectDialog.value = true
}

async function confirmRejection() {
  if (!selectedVerification.value) return
  const reason = rejectionReasonInput.value.trim() || 'Document failed clarity or validity check.'
  isProcessingReview.value = true
  const item = selectedVerification.value
  item.status = 'rejected'
  item.reviewedAt = new Date().toISOString()
  item.reviewedBy = auth.currentUser?.email || 'SuperAdmin'
  item.rejectionReason = reason

  try {
    if (!item.sample) {
      await updateDoc(doc(db, 'verification_requests', item.id), {
        status: 'rejected',
        rejectionReason: reason,
        reviewedAt: item.reviewedAt,
        reviewedBy: item.reviewedBy
      })
    }
    if (item.userId && !item.sample) {
      await setDoc(doc(db, 'users', item.userId), {
        verificationStatus: 'rejected',
        verificationRejectionReason: reason,
        reviewedAt: item.reviewedAt
      }, { merge: true })
    }
    activityLogs.value.unshift({
      time: new Date().toLocaleTimeString(),
      action: 'Verification_rejected',
      unit: item.userName,
      id: String(activityLogs.value.length + 1).padStart(3, '0')
    })
    showToast(`Verification rejected. Reason logged for user.`, 'info')
  } catch (err) {
    console.warn('Notice updating rejected verification:', err)
    showToast(`Verification rejected.`, 'info')
  } finally {
    isProcessingReview.value = false
    showRejectDialog.value = false
    showVerificationModal.value = false
  }
}

function formatDate(isoString) {
  if (!isoString) return 'Not provided'
  try {
    const d = new Date(isoString)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch (e) {
    return isoString
  }
}

// Navigation & Auth methods
function switchTab(tab) {
  activeTab.value = tab
}

// Client-side convenience check only. The real protection is firestore.rules / storage.rules,
// which re-check admin status on every read and write. Keep this list in sync with the rules.
const ADMIN_EMAILS = ['admin@homesweet.com', 'thyrexgg@gmail.com', 'tesbonnathyrak@gmail.com']

function waitForAuthUser() {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub()
      resolve(user)
    })
  })
}

async function verifyAdminAccess() {
  isVerifying.value = true
  pinError.value = ''
  try {
    const user = auth.currentUser || await waitForAuthUser()
    if (!user) {
      needsSignIn.value = true
      pinError.value = 'You are not signed in.'
      return
    }
    needsSignIn.value = false

    let isAdmin = ADMIN_EMAILS.includes((user.email || '').toLowerCase()) && user.emailVerified === true
    if (!isAdmin) {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid))
        isAdmin = snap.exists() && snap.data().role === 'admin'
      } catch (e) {
        isAdmin = false
      }
    }

    if (isAdmin) {
      isAdminAuthenticated.value = true
      showToast('Admin Console Unlocked', 'success')
      loadFirestoreData()
    } else {
      pinError.value = 'This account is not an administrator.'
    }
  } finally {
    isVerifying.value = false
  }
}

function onGateAction() {
  if (needsSignIn.value) router.push('/login')
  else verifyAdminAccess()
}

function handleLogoutAdmin() {
  isAdminAuthenticated.value = false
  router.push('/home')
}

// Agreement preview
function openAgreementPreview(agreement) {
  activeAgreement.value = agreement
  showAgreementModal.value = true
}

function downloadContractPDF() {
  window.print()
}

// Data fetching
async function readAll(name) {
  try {
    const snap = await getDocs(collection(db, name))
    return snap.docs.map(d => ({ ...d.data(), id: d.id }))
  } catch (err) {
    console.warn(`Could not read ${name}:`, err.code || err.message)
    loadError.value = 'Some records could not be loaded.'
    return []
  }
}

async function loadFirestoreData() {
  loadError.value = ''
  signedInEmail.value = auth.currentUser?.email || ''
  const [users, listings, payments, contracts] = await Promise.all(['users', 'properties', 'payments', 'agreements'].map(readAll))
  // Email addresses live in each member's private document, which only admins can list
  const emails = {}
  try {
    const priv = await getDocs(collectionGroup(db, 'private'))
    priv.forEach(d => { if (d.data().email) emails[d.ref.parent.parent.id] = d.data().email })
  } catch (err) {
    console.warn('Private emails not available:', err.code || err.message)
  }
  members.value = users.map(u => ({
    id: u.id,
    role: u.role || 'resident',
    name: [u.firstName, u.lastName].filter(Boolean).join(' ') || u.name || 'Not provided',
    email: emails[u.id] || u.email || 'Not provided',
    verification: u.verificationStatus || 'unverified',
    joined: u.createdAt ? formatDate(u.createdAt) : 'Not provided'
  }))
  liveListings.value = listings.map(l => normalizeListing(l.id, l))
  paymentCount.value = payments.length
  agreements.value = [...contracts.map(toAgreementCard), ...agreements.value.filter(a => a.sample)]

  // Fetch live verification requests
  try {
    const verifSnap = await getDocs(collection(db, 'verification_requests'))
    if (!verifSnap.empty) {
      const liveVerifs = []
      verifSnap.forEach(d => {
        liveVerifs.push(reviewableRequest({ ...d.data(), id: d.id, sample: false }))
      })
      verificationRequests.value = [...liveVerifs, ...verificationRequests.value.filter(v => v.sample)]
    }
  } catch (vErr) {
    console.warn('Live verification requests fetch notice:', vErr)
  }
}

onMounted(() => {
  if (route.query.tab) {
    activeTab.value = route.query.tab
  } else {
    activeTab.value = 'verifications'
  }
  verifyAdminAccess()
  if (auth.currentUser?.photoURL) {
    adminUserAvatar.value = auth.currentUser.photoURL
  }
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

*, *::before, *::after {
  box-sizing: border-box;
}

.admin-app {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  min-height: 100vh;
  background-color: #FAF8F5;
  color: #2A2421;
}

/* Stand-ins when a record has no picture */
.retention-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 16px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #FEF3C7;
  color: #92400E;
  font-size: 0.9rem;
}

.retention-note {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #F2EDE9;
  color: #5C4E4E;
  font-size: 0.85rem;
}

.avatar-initial {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #F2EDE9;
  color: #5C4E4E;
  font-weight: 700;
}

.doc-media-empty {
  display: block;
  padding: 24px 12px;
  text-align: center;
  color: #8C7E7E;
  font-size: 0.85rem;
}

.sample-tag {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 50px;
  background: #FEF3C7;
  color: #92400E;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
}

/* ══════════════════════════════════════════════════════════════
   LOGIN OVERLAY (GATE)
══════════════════════════════════════════════════════════════ */
.admin-login-overlay {
  position: fixed;
  inset: 0;
  background: rgba(42, 36, 33, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.admin-login-card {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(237, 232, 227, 0.95);
  max-width: 440px;
  width: 100%;
  padding: 36px 32px;
  box-shadow: var(--shadow-elevation-3-specular, 0 16px 36px rgba(42, 36, 33, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95));
  text-align: center;
}

.admin-badge-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #F4EDEA;
  color: #5C4E4E;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.admin-login-header h2 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 6px;
}

.admin-login-header p {
  font-size: 0.88rem;
  color: #6B5D5D;
  line-height: 1.5;
  margin-bottom: 24px;
}

.admin-login-form .form-group {
  text-align: left;
  margin-bottom: 16px;
}

.admin-login-form label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: #5C4E4E;
  margin-bottom: 6px;
}

.admin-input {
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid #D1D5DB;
  border-radius: 10px;
  font-size: 1rem;
  font-family: inherit;
  outline: none;
  transition: all 0.2s;
}

.admin-input:focus {
  border-color: #5C4E4E;
  box-shadow: 0 0 0 3px rgba(92, 78, 78, 0.15);
}

.error-msg {
  display: block;
  font-size: 0.8rem;
  color: #DC2626;
  margin-top: 6px;
}

.pin-hint-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.78rem;
  color: #6B5D5D;
  margin-bottom: 24px;
  text-align: left;
}

.admin-login-actions {
  display: flex;
  gap: 12px;
}

.btn-cancel {
  flex: 1;
  padding: 11px 16px;
  border: 1px solid #EDE8E3;
  background: #ffffff;
  color: #5C4E4E;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-cancel:hover {
  background: #FAF8F5;
}

.btn-unlock {
  flex: 1.3;
  padding: 11px 16px;
  border: none;
  background: #5C4E4E;
  color: #ffffff;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-unlock:hover {
  background: #473B3B;
}

/* ══════════════════════════════════════════════════════════════
   TOP HEADER BAR
══════════════════════════════════════════════════════════════ */
/* Guarantees no hairline gap can show above the top bar, regardless of
   any ancestor's sub-pixel rounding at fractional display scaling --
   pinned to the true viewport edge rather than the in-flow layout. */
.top-edge-patch {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #5C4E4E;
  z-index: 101;
  pointer-events: none;
}

.admin-top-bar {
  background-color: #5C4E4E;
  height: 60px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -8px 0 0 #5C4E4E, var(--shadow-elevation-2-specular, 0 4px 16px rgba(42, 36, 33, 0.12));
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: sticky;
  top: -1px;
  z-index: 100;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  color: #ffffff;
  cursor: pointer;
}

.brand-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: -0.3px;
}

.top-bar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.exit-admin-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.exit-admin-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.admin-avatar-wrap {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.6);
}

.admin-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ══════════════════════════════════════════════════════════════
   BODY & SIDEBAR
══════════════════════════════════════════════════════════════ */
.admin-main-body {
  display: flex;
  min-height: calc(100vh - 60px);
}

.admin-sidebar {
  width: 230px;
  background: #ffffff;
  border-right: 1px solid #EDE8E3;
  padding: 24px 16px;
  flex-shrink: 0;
  box-shadow: var(--shadow-elevation-1, 0 2px 8px rgba(42, 36, 33, 0.04));
}

.sidebar-heading {
  font-size: 1.35rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 24px;
  padding-left: 8px;
}

.sidebar-section {
  margin-bottom: 22px;
}

.section-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #6B5D5D;
  margin-bottom: 8px;
  padding-left: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.sidebar-nav-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: none;
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #5C4E4E;
  cursor: pointer;
  transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  margin-bottom: 4px;
  text-align: left;
}

.sidebar-nav-btn:hover {
  background: #FAF8F5;
  color: #2A2421;
}

.sidebar-nav-btn.active {
  background: #5C4E4E;
  color: #ffffff;
  font-weight: 600;
  box-shadow: var(--shadow-elevation-1, 0 2px 6px rgba(92, 78, 78, 0.2));
}

/* ══════════════════════════════════════════════════════════════
   CONTENT VIEW & PANE TOP ROW
══════════════════════════════════════════════════════════════ */
.admin-content-view {
  flex: 1;
  padding: 28px 36px;
  overflow-y: auto;
}

.pane-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
  flex-wrap: wrap;
}

.search-pill-container {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1.5px solid #EDE8E3;
  border-radius: 9999px;
  padding: 8px 16px;
  width: 280px;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 6px rgba(42, 36, 33, 0.04));
  transition: all 0.2s ease;
}

.search-pill-container:focus-within {
  border-color: #5C4E4E;
  box-shadow: 0 0 0 3px rgba(92, 78, 78, 0.12);
}

.search-pill-input {
  border: none;
  outline: none;
  font-size: 0.88rem;
  color: #2A2421;
  width: 100%;
  font-family: inherit;
}

.btn-refresh-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #5C4E4E;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.2s, color 0.2s;
}

.btn-refresh-pill:hover {
  border-color: #5C4E4E;
  color: #2A2421;
}

.btn-primary-action {
  background: #5C4E4E;
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: var(--shadow-elevation-2, 0 4px 12px rgba(92, 78, 78, 0.2));
}

.btn-primary-action:hover {
  background: #473B3B;
  transform: translateY(-1px);
  box-shadow: var(--shadow-elevation-3, 0 6px 18px rgba(92, 78, 78, 0.25));
}

/* ══════════════════════════════════════════════════════════════
   TAB 1: DASHBOARD
══════════════════════════════════════════════════════════════ */
.dashboard-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 32px;
}

.agreements-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.agreement-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 14px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
}

.agreement-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-elevation-2-specular, 0 8px 20px rgba(42, 36, 33, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95));
  border-color: rgba(92, 78, 78, 0.3);
}

.pdf-badge {
  width: 44px;
  height: 52px;
  background: #fee2e2;
  border-radius: 6px;
  border-top-right-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
}

.pdf-tag {
  font-size: 0.72rem;
  font-weight: 800;
  color: #ef4444;
  letter-spacing: 0.5px;
}

.agreement-info {
  flex: 1;
}

.agreement-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 3px;
}

.agreement-sub {
  font-size: 0.75rem;
  color: #6B5D5D;
  margin: 1px 0;
}

.agreement-duration {
  display: inline-block;
  font-size: 0.72rem;
  color: #6B5D5D;
  margin-top: 4px;
}

.agreement-date {
  font-size: 0.72rem;
  color: #6B5D5D;
  align-self: flex-end;
  margin-bottom: 4px;
}

.empty-state-card {
  background: #fff;
  border: 1px dashed #EDE8E3;
  border-radius: 14px;
  padding: 32px;
  text-align: center;
  color: #6B5D5D;
  font-size: 0.9rem;
  box-shadow: var(--shadow-elevation-1-specular);
}

/* Metrics Column */
.metrics-column {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.section-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 16px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.metric-card {
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 14px;
  padding: 20px 24px;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-elevation-2-specular, 0 8px 20px rgba(42, 36, 33, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95));
  border-color: rgba(92, 78, 78, 0.25);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-label {
  font-size: 0.88rem;
  font-weight: 600;
  color: #5C4E4E;
}

.metric-trend {
  font-size: 0.82rem;
  font-weight: 700;
}

.metric-trend.ok {
  color: #2E7D32;
}

.metric-trend.positive {
  color: #2E7D32;
}

.metric-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: #2A2421;
}

/* Activity Logs */
.logs-table-container {
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 10px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
}

.logs-table {
  width: 100%;
  border-collapse: collapse;
}

.logs-table tr {
  border-bottom: 1px solid #EDE8E3;
  transition: background 0.15s;
}

.logs-table tr:last-child {
  border-bottom: none;
}

.logs-table tr:hover {
  background: #FAF8F5;
}

.logs-table td {
  padding: 16px 20px;
  font-size: 0.88rem;
}

.log-time {
  font-weight: 600;
  color: #2A2421;
  width: 120px;
}

.log-action {
  font-weight: 600;
  color: #2A2421;
}

.log-unit {
  color: #5C4E4E;
}

.log-id {
  color: #6B5D5D;
  text-align: right;
  font-weight: 500;
}

/* ══════════════════════════════════════════════════════════════
   DATA TABLES (Landlords, Tenants)
══════════════════════════════════════════════════════════════ */
.data-table-card {
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  overflow-x: auto;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 10px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.data-table th {
  background: #FAF8F5;
  padding: 14px 20px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #5C4E4E;
  border-bottom: 1px solid #EDE8E3;
  white-space: nowrap;
}

.data-table td {
  padding: 16px 20px;
  font-size: 0.88rem;
  color: #2A2421;
  border-bottom: 1px solid #EDE8E3;
  white-space: nowrap;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.data-table tr:hover td {
  background: #FAF8F5;
}

.cell-primary {
  font-weight: 600;
  color: #2A2421;
}

.cell-price {
  font-weight: 700;
  color: #2A2421;
}

.status-pill {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 0.76rem;
  font-weight: 600;
}

.status-pill.paid {
  background: #E8F5E9;
  color: #2E7D32;
  border: 1px solid #C8E6C9;
}

.status-pill.pending {
  background: #FFF8E1;
  color: #B78103;
  border: 1px solid #FFECB3;
}

/* ══════════════════════════════════════════════════════════════
   APPLICATION FORMS (Landlord & Tenant Forms matching mockups)
══════════════════════════════════════════════════════════════ */
.form-pane-container {
  max-width: 820px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #EDE8E3;
  padding: 36px;
  margin: 0 auto;
  box-shadow: var(--shadow-elevation-2-specular, 0 6px 24px rgba(42, 36, 33, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95));
}

.form-header-bar {
  margin-bottom: 24px;
}

.btn-back-text {
  background: none;
  border: none;
  color: #5C4E4E;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 8px;
  display: inline-block;
}

.btn-back-text:hover {
  color: #473B3B;
  text-decoration: underline;
}

.form-main-heading {
  font-size: 1.45rem;
  font-weight: 700;
  color: #2A2421;
  text-align: center;
}

.styled-admin-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-banner-title {
  background: #5C4E4E;
  color: #ffffff;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  margin-top: 10px;
}

.form-row {
  display: flex;
  gap: 14px;
}

.form-row.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-row.single-col {
  display: flex;
}

.form-input-box {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid #D1D5DB;
  border-radius: 10px;
  font-size: 0.92rem;
  font-family: inherit;
  outline: none;
  transition: all 0.2s;
}

.form-input-box:focus {
  border-color: #5C4E4E;
  box-shadow: 0 0 0 3px rgba(92, 78, 78, 0.12);
}

.checkbox-row {
  display: flex;
  gap: 24px;
  padding: 6px 4px;
}

.check-box-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  color: #2A2421;
  cursor: pointer;
}

.form-submit-row {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}

/* ══════════════════════════════════════════════════════════════
   PROPERTIES GRID (House tab matching media_1788721279915.png)
══════════════════════════════════════════════════════════════ */
.sub-pane-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 20px;
}

.properties-admin-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.property-admin-card {
  background: #ffffff;
  border: 1px solid rgba(237, 232, 227, 0.9);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.9));
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
}

.property-admin-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-elevation-2-specular, 0 8px 22px rgba(42, 36, 33, 0.09), inset 0 1px 0 rgba(255, 255, 255, 1));
}

.prop-thumb-wrap {
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.prop-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.prop-details-box {
  padding: 16px;
}

.prop-header-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.prop-loc-name {
  font-size: 0.88rem;
  font-weight: 700;
  color: #2A2421;
}

.prop-price-tag {
  font-size: 0.85rem;
  font-weight: 600;
  color: #5C4E4E;
}

.prop-landlord-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: #6B5D5D;
  margin-bottom: 16px;
}

.prop-card-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.btn-view-detail {
  background: #5C4E4E;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-view-detail:hover {
  background: #473B3B;
}

.btn-chat-icon {
  width: 34px;
  height: 34px;
  border: 1px solid #EDE8E3;
  border-radius: 8px;
  background: #FAF8F5;
  color: #5C4E4E;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-chat-icon:hover {
  background: #F4EDEA;
  border-color: #5C4E4E;
  color: #473B3B;
}

/* Static Cards for Help / Security / Status */
.static-card {
  background: #ffffff;
  border: 1px solid rgba(237, 232, 227, 0.9);
  border-radius: 12px;
  padding: 28px;
  max-width: 680px;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
}

.static-card h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 12px;
}

.static-card p {
  font-size: 0.92rem;
  color: #5C4E4E;
  line-height: 1.6;
  margin-bottom: 12px;
}

.badge-active {
  color: #2E7D32;
  font-weight: 700;
}

.quick-links-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-item {
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.88rem;
  color: #2A2421;
}

.btn-secondary {
  padding: 10px 18px;
  border: 1px solid #EDE8E3;
  background: #fff;
  color: #DC2626;
  font-weight: 600;
  border-radius: 10px;
  cursor: pointer;
  margin-top: 12px;
}

/* ══════════════════════════════════════════════════════════════
   MODAL DIALOGS
══════════════════════════════════════════════════════════════ */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(42, 36, 33, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 20px;
  overflow-y: auto;
}

.modal-window {
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #EDE8E3;
  width: 100%;
  box-shadow: 0 20px 40px rgba(92, 78, 78, 0.2);
  position: relative;
}

/* Agreement Preview Modal */
.preview-modal-window {
  max-width: 680px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #EDE8E3;
}

.modal-back-btn {
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #5C4E4E;
}

.modal-title-bar h2 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #2A2421;
}

.btn-print {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #5C4E4E;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-print:hover {
  background: #473B3B;
}

.contract-doc {
  padding: 28px 36px;
  overflow-y: auto;
  font-family: 'DM Sans', sans-serif;
}

.contract-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}

.doc-logo-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.doc-badge-icon {
  background: #5C4E4E;
  color: #fff;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.9rem;
}

.doc-domain {
  font-size: 0.8rem;
  color: #6B5D5D;
}

.doc-contact-info {
  font-size: 0.76rem;
  color: #6B5D5D;
  text-align: right;
  line-height: 1.4;
}

.contract-banner-bar {
  height: 28px;
  background: #5C4E4E;
  width: 100%;
  margin-bottom: 24px;
}

.contract-heading {
  text-align: center;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #2A2421;
  margin-bottom: 24px;
}

.contract-meta {
  margin-bottom: 16px;
  font-size: 0.85rem;
  line-height: 1.5;
  color: #2A2421;
}

.contract-intro {
  font-size: 0.85rem;
  line-height: 1.6;
  margin-bottom: 12px;
  color: #2A2421;
}

.contract-terms {
  padding-left: 20px;
  font-size: 0.83rem;
  line-height: 1.7;
  margin-bottom: 20px;
  color: #2A2421;
}

.contract-sign-notice {
  font-size: 0.8rem;
  color: #6B5D5D;
  margin-bottom: 24px;
  display: block;
}

.contract-signatures {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}

.sig-col {
  text-align: center;
  width: 180px;
}

.sig-drawing {
  font-family: 'Brush Script MT', cursive, serif;
  font-size: 1.8rem;
  color: #2A2421;
  margin-bottom: 4px;
}

.sig-line {
  border-top: 1px solid #D1D5DB;
  margin-bottom: 6px;
}

.sig-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: #2A2421;
}

.sig-role {
  font-size: 0.75rem;
  color: #6B5D5D;
}

.doc-footer-link {
  text-align: center;
  font-size: 0.7rem;
  color: #5C4E4E;
  margin-top: 28px;
}

/* Upload Contract Modal */
.upload-contract-window {
  max-width: 580px;
  padding: 28px 32px;
}

.upload-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 28px 0;
  margin-bottom: 20px;
}

.upload-modal-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2A2421;
}

.btn-close-x {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #5C4E4E;
  cursor: pointer;
}

.dropzone-box {
  border: 2px dashed #D1D5DB;
  border-radius: 12px;
  padding: 36px 20px;
  text-align: center;
  cursor: pointer;
  background: #FAF8F5;
  transition: background 0.15s, border-color 0.15s;
}

.dropzone-box:hover {
  background: #F4EDEA;
  border-color: #5C4E4E;
}

.cloud-icon-wrap {
  position: relative;
  display: inline-block;
  margin-bottom: 12px;
  color: #5C4E4E;
}

.cloud-arrow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -30%);
}

.dropzone-text {
  font-size: 0.95rem;
  color: #2A2421;
  margin-bottom: 4px;
}

.dropzone-text.uploaded {
  color: #2E7D32;
}

.browse-link {
  color: #5C4E4E;
  font-weight: 600;
  text-decoration: underline;
}

.dropzone-sub {
  font-size: 0.78rem;
  color: #6B5D5D;
}

.or-divider {
  display: flex;
  align-items: center;
  margin: 18px 0;
  gap: 12px;
}

.or-line {
  flex: 1;
  height: 1px;
  background: #EDE8E3;
}

.or-text {
  font-size: 0.8rem;
  color: #6B5D5D;
}

.url-section-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 8px;
}

.url-input-row {
  display: flex;
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  border-radius: 8px;
  padding: 4px 6px;
  gap: 8px;
}

.url-input-field {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  padding: 8px 10px;
  font-size: 0.88rem;
  font-family: inherit;
  color: #2A2421;
}

.btn-url-upload {
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 6px;
  padding: 6px 16px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #5C4E4E;
  cursor: pointer;
}

.btn-url-upload:hover {
  background: #F4EDEA;
}

.upload-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding: 0 28px 24px;
}

/* Add Property Modal */
.add-prop-window {
  max-width: 520px;
  padding: 28px;
}

.modal-form-body {
  margin-top: 14px;
}

/* Toast */
.admin-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  background: #2A2421;
  color: #ffffff;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  box-shadow: 0 10px 25px rgba(42, 36, 33, 0.2);
  z-index: 99999;
}

.admin-toast.success {
  background: #2E7D32;
}

.admin-toast.error {
  background: #DC2626;
}

/* ══════════════════════════════════════════════════════════════
   VERIFICATIONS DASHBOARD & PROPERTY FILTERING STYLES
══════════════════════════════════════════════════════════════ */
.nav-badge-pill {
  background: #B91C1C;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 50px;
  margin-left: auto;
}

.verif-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.verif-kpi-card {
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.verif-kpi-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-elevation-2-specular, 0 8px 22px rgba(42, 36, 33, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95));
  border-color: rgba(92, 78, 78, 0.3);
}

.kpi-icon-bubble {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-icon-bubble.pending { background: #FEF3C7; color: #D97706; }
.kpi-icon-bubble.approved { background: #ECFDF5; color: #047857; }
.kpi-icon-bubble.rejected { background: #FEE2E2; color: #B91C1C; }
.kpi-icon-bubble.total { background: #F4EDEA; color: #5C4E4E; }

.kpi-meta {
  display: flex;
  flex-direction: column;
}

.kpi-label {
  font-size: 0.78rem;
  font-weight: 500;
  color: #6B5D5D;
}

.kpi-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: #2A2421;
}

.verif-controls-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 16px;
}

.verif-tabs {
  display: flex;
  gap: 8px;
}

.verif-tab-btn {
  padding: 6px 14px;
  font-size: 0.82rem;
  font-weight: 600;
  border-radius: 50px;
  border: 1px solid #EDE8E3;
  background: #ffffff;
  color: #5C4E4E;
  cursor: pointer;
  transition: all 0.15s ease;
}

.verif-tab-btn.active {
  background: #5C4E4E;
  color: #ffffff;
  border-color: #5C4E4E;
}

.verif-sort-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: #6B5D5D;
}

.verif-sort-select {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #EDE8E3;
  background: #ffffff;
  font-size: 0.8rem;
  color: #2A2421;
  outline: none;
}

/* Verification Table */
.verif-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.verif-table th {
  padding: 12px 16px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #6B5D5D;
  border-bottom: 1px solid #EDE8E3;
  background: #FAF8F5;
}

.verif-table td {
  padding: 14px 16px;
  font-size: 0.85rem;
  border-bottom: 1px solid #F4EDEA;
  vertical-align: middle;
}

.verif-table-row:hover {
  background: #FCFBF9;
}

.applicant-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.applicant-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.applicant-info {
  display: flex;
  flex-direction: column;
}

.applicant-name {
  font-weight: 600;
  color: #2A2421;
}

.applicant-email {
  font-size: 0.75rem;
  color: #6B5D5D;
}

.doc-cell {
  display: flex;
  flex-direction: column;
}

.doc-type {
  font-weight: 600;
  color: #5C4E4E;
}

.doc-id-num {
  font-size: 0.75rem;
  color: #6B5D5D;
}

.match-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.match-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 50px;
  display: inline-block;
  width: fit-content;
}

.match-pill.match-high {
  background: #ECFDF5;
  color: #047857;
}

.match-pill.match-low {
  background: #FEE2E2;
  color: #B91C1C;
}

.liveness-badge {
  font-size: 0.7rem;
  font-weight: 600;
}

.liveness-badge.passed { color: #047857; }
.liveness-badge.warning { color: #B45309; }

.status-badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 50px;
  display: inline-block;
}

.status-badge.pending { background: #FEF3C7; color: #D97706; }
.status-badge.approved { background: #ECFDF5; color: #047857; }
.status-badge.rejected { background: #FEE2E2; color: #B91C1C; }

.btn-review-inspect {
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid #5C4E4E;
  background: #ffffff;
  color: #5C4E4E;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-review-inspect:hover {
  background: #5C4E4E;
  color: #ffffff;
}

/* Property Filter Toolbar */
.property-filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  padding: 14px 18px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-elevation-1-specular, 0 2px 8px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9));
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-group label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #6B5D5D;
}

.filter-select {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #EDE8E3;
  background: #FAF8F5;
  font-size: 0.82rem;
  color: #2A2421;
  outline: none;
}

.btn-clear-filters {
  padding: 6px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  background: none;
  border: 1px dashed #8C7E7E;
  border-radius: 8px;
  color: #6B5D5D;
  cursor: pointer;
  margin-top: 16px;
}

.btn-clear-filters:hover {
  border-color: #5C4E4E;
  color: #5C4E4E;
}

.sub-pane-header-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16px;
}

.results-count-text {
  font-size: 0.8rem;
  color: #6B5D5D;
}

.prop-type-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(42, 36, 33, 0.75);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 50px;
  backdrop-filter: blur(4px);
}

.prop-specs-line {
  font-size: 0.78rem;
  color: #6B5D5D;
  margin-bottom: 6px;
}

/* Dossier Modal Window */
.verif-dossier-window {
  max-width: 900px !important;
  width: 95% !important;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 20px !important;
  box-shadow: var(--shadow-elevation-4-specular, 0 24px 48px rgba(42, 36, 33, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95)) !important;
  border: 1px solid rgba(237, 232, 227, 0.95) !important;
}

.dossier-header-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dossier-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 20px 28px;
}

.dossier-user-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px;
  border-radius: 12px;
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  margin-bottom: 18px;
}

.dossier-avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  object-fit: cover;
}

.dossier-user-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #2A2421;
  margin: 0 0 2px;
}

.dossier-user-email {
  font-size: 0.82rem;
  color: #5C4E4E;
  display: block;
}

.dossier-user-phone {
  font-size: 0.78rem;
  color: #6B5D5D;
}

.meta-section-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #5C4E4E;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.meta-data-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #F4EDEA;
  font-size: 0.82rem;
}

.meta-data-label {
  color: #6B5D5D;
}

.meta-data-val {
  font-weight: 600;
  color: #2A2421;
}

.dossier-audit-box {
  margin-top: 20px;
  padding: 14px;
  background: #FAF8F5;
  border-radius: 10px;
  border: 1px solid #EDE8E3;
}

.rejection-reason-box {
  margin-top: 10px;
  padding: 10px;
  background: #FEE2E2;
  border-radius: 8px;
}

.rejection-reason-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: #B91C1C;
  display: block;
}

.rejection-reason-text {
  font-size: 0.8rem;
  color: #7F1D1D;
  margin: 4px 0 0;
}

.doc-media-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 18px;
}

.doc-media-card {
  border: 1px solid #EDE8E3;
  border-radius: 12px;
  overflow: hidden;
  background: #FAF8F5;
}

.doc-media-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #5C4E4E;
  border-bottom: 1px solid #EDE8E3;
}

.link-open-full {
  color: #5C4E4E;
  text-decoration: underline;
}

.doc-media-img-wrap {
  width: 100%;
  height: 160px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.doc-media-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ai-scorecard {
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  border-radius: 12px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.scorecard-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
}

.score-lbl {
  color: #5C4E4E;
}

.score-stat {
  font-weight: 700;
}

.text-success { color: #047857; }
.text-warning { color: #B45309; }
.text-muted { color: #6B5D5D; font-weight: 600; }

.verification-methodology-box {
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  border-radius: 10px;
  margin-top: 12px;
  font-size: 0.8rem;
  line-height: 1.55;
  color: #5C4E4E;
}

.methodology-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  cursor: pointer;
  padding: 12px 16px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #2A2421;
  font-family: inherit;
}

.methodology-chevron {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.verification-methodology-box.expanded .methodology-chevron {
  transform: rotate(180deg);
}

.methodology-details {
  padding: 0 16px 14px;
}

.methodology-details ul {
  margin: 0 0 10px 18px;
  padding: 0;
}

.methodology-details .methodology-limitation {
  margin: 0;
  padding-top: 8px;
  border-top: 1px solid #EDE8E3;
  color: #6B5D5D;
}

.dossier-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 28px;
  border-top: 1px solid #EDE8E3;
}

.btn-reject-action {
  padding: 10px 18px;
  border-radius: 8px;
  border: 1px solid #B91C1C;
  background: #ffffff;
  color: #B91C1C;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-reject-action:hover {
  background: #B91C1C;
  color: #ffffff;
}

.btn-approve-action {
  padding: 10px 22px;
  border-radius: 8px;
  border: none;
  background: #047857;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-approve-action:hover:not(:disabled) {
  background: #047857;
}

.btn-approve-action:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Reject Dialog Window */
.reject-dialog-window {
  max-width: 520px !important;
  width: 90% !important;
}

.reject-dialog-body {
  padding: 18px 24px;
}

.reject-dialog-subtitle {
  font-size: 0.85rem;
  color: #5C4E4E;
  margin-bottom: 14px;
  line-height: 1.4;
}

.quick-reason-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.reason-pill {
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 50px;
  border: 1px solid #EDE8E3;
  background: #FAF8F5;
  color: #5C4E4E;
  cursor: pointer;
}

.reason-pill:hover {
  border-color: #5C4E4E;
}

.form-input-lbl {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  color: #5C4E4E;
  margin-bottom: 6px;
}

.reject-reason-textarea {
  width: 100%;
  border-radius: 8px;
  border: 1px solid #EDE8E3;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 0.85rem;
  color: #2A2421;
  outline: none;
  resize: vertical;
}

.btn-confirm-reject {
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  background: #B91C1C;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-confirm-reject:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 1024px) {
  .verif-kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dossier-body {
    grid-template-columns: 1fr;
  }
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  .properties-admin-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .admin-main-body {
    flex-direction: column;
  }
  .admin-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #EDE8E3;
  }
  .properties-admin-grid {
    grid-template-columns: 1fr;
  }
  .form-row.two-col {
    grid-template-columns: 1fr;
  }
  .verif-kpi-grid {
    grid-template-columns: 1fr;
  }
  .doc-media-grid {
    grid-template-columns: 1fr;
  }
}
.admin-gate-msg { font-size: 0.9375rem; line-height: 1.6; color: #5C4E4E; margin: 0 0 12px; }
</style>
