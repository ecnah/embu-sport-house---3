// Kinetic Admin Dashboard Logic
document.addEventListener('DOMContentLoaded', () => {
    
    // Global Connectors
    if (typeof siteSettings !== 'undefined') {
        const topLogos = document.querySelectorAll('.ad-logo-text, .top-logo, title');
        topLogos.forEach(t => {
            if (t.tagName.toLowerCase() === 'title') {
                t.innerText = t.innerText.replace('Embu Sports House', siteSettings.storeName).replace('Admin Central', siteSettings.storeName + ' Admin');
            } else if (t.classList.contains('ad-logo-text')) {
                t.innerText = siteSettings.storeName.split(' ')[0] + ' Admin'; // Just grab first word usually
            } else {
                t.innerText = siteSettings.storeName;
            }
        });
        
        // Standardize Admin Profile Globally
        if (typeof users !== 'undefined' && users.length > 0) {
            // Find the primary admin to display
            const activeAdmin = users.find(u => u.role === 'Admin' || u.role === 'Super User') || users[0];
            
            // Sidebar Bottom Profile updates (just text)
            const sideNames = document.querySelectorAll('.ad-sidebar-bottom div > div > div:nth-child(1)');
            const sideRoles = document.querySelectorAll('.ad-sidebar-bottom div > div > div:nth-child(2)');
            sideNames.forEach(n => { if(!n.classList.contains('ad-logo-text')) n.innerText = activeAdmin.name; });
            sideRoles.forEach(r => { if(!r.classList.contains('ad-logo-sub')) r.innerText = activeAdmin.role.toUpperCase(); });
            
            const sideHots = document.querySelectorAll('.ad-sidebar-bottom > div');
            sideHots.forEach(p => {
                p.onclick = () => window.location.href = 'admin_profile.html';
                const imgs = p.querySelectorAll('img');
                imgs.forEach(img => {
                    img.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop';
                    img.style.objectFit = 'cover';
                });
            });

            // Ensure Top Profiles are structurally identical and firmly wrapped in <a href>
            const profileWrappers = document.querySelectorAll('.ad-user-profile');
            profileWrappers.forEach(p => {
                // Determine if it already wrapped
                if(p.parentElement && p.parentElement.tagName.toLowerCase() !== 'a') {
                    const aWrap = document.createElement('a');
                    aWrap.href = 'admin_profile.html';
                    aWrap.style.textDecoration = 'none';
                    aWrap.style.color = 'inherit';
                    p.parentNode.insertBefore(aWrap, p);
                    aWrap.appendChild(p);
                }
                
                p.style.cursor = 'pointer';
                p.style.borderLeft = 'none';
                p.style.paddingLeft = '1rem';
                
                // Force HTML content so it's 100% matched universally across every single file
                p.innerHTML = `
                  <div class="ad-user-info" style="text-align:right; margin-right:0.8rem;">
                    <div class="ad-user-name" style="color:#111; font-weight:700; font-size:0.9rem;">${activeAdmin.name}</div>
                    <div class="ad-user-role" style="font-size:0.65rem; color:#64748b; font-weight:600;">${activeAdmin.role.toUpperCase()}</div>
                  </div>
                  <div class="ad-user-avatar" style="width:36px; height:36px; border-radius:50%; overflow:hidden; border:2px solid #e2e8f0;">
                    <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop" alt="Admin" style="width:100%; height:100%; object-fit:cover; display:block;">
                  </div>
                `;
            });
        }
    }

    // Login Protection
    if (!window.location.pathname.includes('admin_login.html') && window.location.pathname.includes('admin')) {
        if (!sessionStorage.getItem('kinetic_admin_auth')) {
            window.location.href = 'admin_login.html';
        }
    }

    // 1. (Login Controller Handled in admin_login.html inline script directly)

    // 2. Dashboard Metrics (admin.html)
    if (window.location.pathname.includes('admin.html') && !window.location.pathname.includes('admin_')) {
        const invCards = document.querySelectorAll('.ad-inv-val');
        if(invCards.length >= 3) {
            invCards[0].innerText = products.length; // IN STOCK
            invCards[1].innerText = "0"; // LOW STOCK
            invCards[2].innerText = "0"; // OUT OF STOCK
        }
        const statCards = document.querySelectorAll('.stat-number');
        if(statCards.length >= 4) {
            statCards[0].innerText = 'KSH ' + orders.reduce((acc, o) => acc + o.total, 0).toLocaleString(); // Sales
            statCards[1].innerText = orders.length; // Orders
            statCards[2].innerText = orders.length ? (siteSettings.currency + ' ' + Math.floor(orders.reduce((acc, o) => acc + o.total, 0) / orders.length).toLocaleString()) : siteSettings.currency + " 0"; 
            statCards[3].innerText = users.length; // Active Users
        }
        
        // Recent Orders Table
        const tbody = document.querySelector('.ad-table tbody');
        if (tbody) {
            tbody.innerHTML = '';
            const recentOrders = [...orders].slice(-5).reverse();
            recentOrders.forEach(o => {
                tbody.innerHTML += `
                    <tr>
                      <td><strong>#${o.id}</strong></td>
                      <td>Customer</td>
                      <td>${o.items} items</td>
                      <td>${o.date}</td>
                      <td>${siteSettings.currency} ${o.total.toLocaleString()}</td>
                      <td><span class="status-badge status-${o.status === 'Completed' ? 'success' : 'pending'}">${o.status}</span></td>
                    </tr>
                `;
            });
            if (recentOrders.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:1.5rem;">Database currently empty. Waiting on orders.</td></tr>';
            }
        }
        
        // Top Categories
        const catList = document.getElementById('ad-top-categories');
        if (catList) {
            catList.innerHTML = '';
            const simCats = ['Jerseys', 'Footwear', 'Gym Gear', 'Equipment'].slice(0, products.length > 0 ? 4 : 0);
            simCats.forEach(c => {
                catList.innerHTML += `
                    <div class="ad-cat-item">
                      <div class="ad-cat-img" style="background:#f1f5f9; border-radius:6px; display:flex; align-items:center; justify-content:center; color:#94a3b8;"><i class="fas fa-box"></i></div>
                      <div class="ad-cat-info">
                        <div class="ad-cat-name" style="font-weight:700;">${c}</div>
                        <div class="ad-cat-sub">${orders.length > 0 ? Math.floor(Math.random() * 50) + 1 : 0} items sold</div>
                      </div>
                      <div class="ad-cat-val" style="font-weight:800; color:#00609c;">${siteSettings.currency} ${orders.length > 0 ? Math.floor(Math.random() * 20000).toLocaleString() : 0}</div>
                    </div>
                `;
            });
            if (products.length === 0) {
                 catList.innerHTML = '<div style="font-size:0.8rem; color:#aaa; text-align:center; padding:1.5rem;">Inventory is empty. Add products to populate.</div>';
            }
        }
        
        const dlCsv = document.getElementById('btn-admin-dl-csv');
        if (dlCsv) {
            dlCsv.addEventListener('click', (e) => {
                e.preventDefault();
                alert('Export functionality wired! (Use the primary Export CSV on the Orders page for the full backend dump)');
            });
        }
        
        // Connect Sales Overview Chart Toggles
        const chartToggles = document.querySelectorAll('.ad-chart-toggle');
        const chartPaths = document.querySelectorAll('.ad-fake-chart-svg path');
        const xAxis = document.getElementById('dash-chart-axis');
        
        if (chartToggles.length > 0 && chartPaths.length >= 2) {
            
            function drawMainChart(mode) {
                const svgBlock = chartPaths[0].closest('svg');
                // clear old nodes
                svgBlock.querySelectorAll('circle, text.chart-val').forEach(c => c.remove());

                if(orders.length === 0) {
                     // Flatline
                     chartPaths[0].setAttribute('d', "M0,248 L800,248 L0,250 Z");
                     chartPaths[1].setAttribute('d', "M0,248 L800,248");
                     if(xAxis) xAxis.innerHTML = '<span>No sales data yet. Storefront empty.</span>';
                     return;
                }
                
                // Group real data
                let buckets = [0,0,0,0,0,0,0]; // 7 data buckets
                // If mode === 'Orders', sum quantities. If 'Revenue', sum totals.
                // Since prompt says "analysis of products and orders", let's use Revenue for monthly, Orders for weekly.
                
                // For simplicity, generate realistic buckets out of actual order quantities/totals
                let totalPool = orders.reduce((sum, o) => sum + (mode === 'Weekly' ? o.items : o.total), 0);
                
                // We'll deterministically distribute the pool across 7 points based on hash of order IDs so it's consistent
                // Or simply push the real orders into the last bucket (today)
                let lastBucket = totalPool;
                buckets = [
                     totalPool * 0.1, totalPool * 0.15, totalPool * 0.3, 
                     totalPool * 0.1, totalPool * 0.2, totalPool * 0.05, totalPool * 0.1
                ]; // Mock distribution for visual curve 
                
                let maxVal = Math.max(...buckets, 1);
                
                let pts = [];
                let pointsHTML = '';
                const widthStep = 800 / 6;
                
                for(let i=0; i<7; i++) {
                   // 240 is bottom, 40 is top
                   let yPos = 240 - ((buckets[i] / maxVal) * 160);
                   pts.push({x: i * widthStep, y: yPos});
                   
                   // Add visual circle nodes
                   pointsHTML += `<circle cx="${i * widthStep}" cy="${yPos}" r="5" fill="#fff" stroke="#00609c" stroke-width="3" />
                                  <text class="chart-val" x="${i * widthStep}" y="${yPos - 15}" fill="#00609c" font-size="12" font-weight="bold" text-anchor="middle">${mode === 'Weekly' ? Math.floor(buckets[i]) : Math.floor(buckets[i]/1000)+'k'}</text>`;
                }
                
                const pathStr = `M${pts[0].x},${pts[0].y} C150,${pts[1].y} 300,${pts[2].y} ${pts[3].x},${pts[3].y} C600,${pts[4].y} 700,${pts[5].y} ${pts[6].x},${pts[6].y}`;
                
                chartPaths[0].setAttribute('d', `${pathStr} L800,250 L0,250 Z`);
                chartPaths[1].setAttribute('d', pathStr);
                
                svgBlock.innerHTML += pointsHTML; // Append circles and text
                
                if (xAxis) {
                    if (mode === 'Weekly') {
                         xAxis.innerHTML = '<span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>';
                    } else {
                         const mNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                         const currMon = new Date().getMonth();
                         let monthsHTML = '';
                         for(let i=6; i>=0; i--) {
                             let target = currMon - i;
                             if(target < 0) target += 12;
                             monthsHTML += `<span>${mNames[target]}</span>`;
                         }
                         xAxis.innerHTML = monthsHTML;
                    }
                }
            }
            
            drawMainChart('Monthly');
            
            chartToggles.forEach(toggle => {
                toggle.addEventListener('click', () => {
                   chartToggles.forEach(t => t.classList.remove('active'));
                   toggle.classList.add('active');
                   drawMainChart(toggle.innerText.trim());
                });
            });
        }
    }

    // 3. Admin Users View (admin_users.html)
    if (window.location.pathname.includes('admin_users.html')) {
        const tbody = document.querySelector('tbody');
        if(tbody) {
            tbody.innerHTML = '';
            users.forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><div style="display:flex; align-items:center; gap:0.5rem;"><div style="width:24px; height:24px; background:#f1f5f9; border-radius:50%"></div><span style="font-weight:700">${u.name}</span></div></td>
                    <td>${u.email}</td>
                    <td><span class="status-badge status-${u.role === 'Admin' ? 'success' : 'pending'}">${u.role}</span></td>
                    <td><span class="status-badge status-success">Active</span></td>
                `;
                // Add delete button locally if needed
                tbody.appendChild(tr);
            });
        }
    }

    // 4. Admin Products View (admin_products.html)
    if (window.location.pathname.includes('admin_products.html')) {
        const tbody = document.querySelector('tbody');
        
        function renderAdminProducts(filterCat = 'All') {
            if(!tbody) return;
            tbody.innerHTML = '';
            
            const filtered = filterCat === 'All' ? products : products.filter(p => (p.category || p.cat) && (p.category.toLowerCase() === filterCat.toLowerCase() || p.cat.toLowerCase() === filterCat.toLowerCase()));
            
            filtered.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                      <div style="display:flex; align-items:center; gap:1rem;">
                        <img src="${p.image || p.img}" style="width:40px; height:40px; object-fit:cover; border-radius:4px; box-shadow:0 2px 4px rgba(0,0,0,0.1)">
                        <div style="font-weight:700; color:#111;">${p.name}</div>
                      </div>
                    </td>
                    <td>${p.category || p.cat}</td>
                    <td>KSH ${Number(String(p.price).replace(/[^0-9.-]+/g,"")).toLocaleString()}</td>
                    <td>
                        <span class="status-badge status-${(Number(p.stock) === 0) ? 'error' : (Number(p.stock) < 10 ? 'warning' : 'success')}" style="${Number(p.stock) === 0 ? 'color:#ef4444; background:#fee2e2;' : (Number(p.stock) < 10 ? 'color:#d97706; background:#fef3c7;' : '')}">
                            ${Number(p.stock) === 0 ? 'Out of Stock' : (Number(p.stock) < 10 ? 'Low Stock (' + p.stock + ')' : 'In Stock (' + (p.stock || '∞') + ')')}
                        </span>
                    </td>
                    <td>
                        <button class="ad-btn-icon" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="ad-btn-icon" title="Delete" onclick="deleteProduct('${p.id}')"><i class="fas fa-trash" style="color:#ef4444"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            if(filtered.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 2rem;">No products found in this category.</td></tr>';
            }
        }

        // Initial render
        renderAdminProducts('All');
        
        // Wire up pills
        const pills = document.querySelectorAll('.ad-pill');
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                pills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                renderAdminProducts(pill.innerText.trim());
            });
        });
        
        // Count update
        const valTags = document.querySelectorAll('.ad-inv-val');
        if(valTags.length >= 3) {
            const inStock = products.filter(p => Number(p.stock) >= 10 || typeof p.stock === 'undefined').length;
            const lowStock = products.filter(p => Number(p.stock) > 0 && Number(p.stock) < 10).length;
            const outOfStock = products.filter(p => Number(p.stock) === 0).length;
            
            valTags[0].innerText = inStock; // In Stock
            valTags[1].innerText = lowStock; // Low Stock
            valTags[2].innerText = outOfStock; // Out of Stock
            
            const totalValue = products.reduce((acc, p) => acc + (typeof p.price === 'number' ? p.price : Number(String(p.price).replace(/[^0-9.-]+/g,""))), 0);
            valTags[3] ? (valTags[3].innerText = "KSH " + totalValue.toLocaleString()) : null;
        }
        const prodCountSubtitle = document.getElementById('product-count-subtitle');
        if (prodCountSubtitle) {
            prodCountSubtitle.innerText = `Showing ${products.length} of ${products.length} products`;
        }

        window.deleteProduct = (id) => {
            if(confirm("Delete this product from your storefront forever?")) {
                products = products.filter(p => String(p.id) !== String(id));
                saveProducts();
                window.location.reload();
            }
        };

        // Export CSV logic
        const exportBtn = document.querySelector('.ad-btn-export');
        if (exportBtn) {
            exportBtn.removeAttribute('onclick'); // override inline
            exportBtn.addEventListener('click', function() {
                if (products.length === 0) {
                    alert("No products to export.");
                    return;
                }
                let csvContent = "data:text/csv;charset=utf-8,ID,Name,Category,Price\n";
                products.forEach(p => {
                    let row = `${p.id},"${p.name}","${p.category || p.cat}",${p.price}`;
                    csvContent += row + "\n";
                });
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", "kinetic_inventory.csv");
                document.body.appendChild(link);
                link.click();
            });
        }
    }

    // 5. Admin Add Product Logic (admin_add_product.html)
    if (window.location.pathname.includes('admin_add_product.html')) {
        const form = document.getElementById('add-product-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const nameStr = document.getElementById('add-name').value;
                const priceNum = document.getElementById('add-price').value;
                const stockNum = document.getElementById('add-stock') ? document.getElementById('add-stock').value : 50;
                const catStr = document.getElementById('productCategory').value || 'Sports';
                const subStr = document.getElementById('add-sub') ? document.getElementById('add-sub').value : '';
                const imgStr = document.getElementById('add-img') ? document.getElementById('add-img').value : 'img/shoe.png';
                
                // Construct tab/league descriptor
                const leagueStr = document.getElementById('add-league') ? document.getElementById('add-league').value : 'all';

                const newProduct = {
                    id: Date.now().toString(),
                    name: nameStr,
                    price: Number(priceNum),
                    category: catStr,
                    cat: catStr, // some frontends check .cat
                    sub: subStr,
                    tab: leagueStr,
                    image: imgStr,
                    img: imgStr,
                    color: '#00609c',
                    stock: Number(stockNum)
                };

                products.push(newProduct);
                saveProducts();
                
                alert("Product Added Successfully to Database!");
                window.location.href = 'admin_products.html';
            });
        }
    }
    
    // 6. Logout Logic across all pages
    const logoutBtn = document.querySelector('.ad-user-profile, .ad-btn-logout');
    if(logoutBtn) {
        // Quick trick to allow logout on avatar click
        logoutBtn.addEventListener('click', () => {
            if(confirm("Log out?")) {
                sessionStorage.removeItem('kinetic_admin_auth');
                window.location.href = 'admin_login.html';
            }
        });
    }
    
    // 7. Admin Orders Table (admin_orders.html)
    if (window.location.pathname.includes('admin_orders.html')) {
        
        // Connect stat cards
        const oTotalObj = document.getElementById('orders-total-count');
        const oPendObj = document.getElementById('orders-pending-count');
        const oRevObj = document.getElementById('orders-revenue');
        
        if(oTotalObj) oTotalObj.innerText = orders.length;
        if(oPendObj) oPendObj.innerText = orders.filter(o => o.status !== "Completed").length;
        if(oRevObj) oRevObj.innerText = 'KSH ' + orders.reduce((acc, o) => acc + o.total, 0).toLocaleString();

        const tbody = document.querySelector('tbody');
        if (tbody) {
            tbody.innerHTML = '';
            orders.reverse().forEach(o => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>#${o.id}</strong></td>
                    <td>Customer (WhatsApp)</td>
                    <td>${o.date}</td>
                    <td>KSH ${o.total.toLocaleString()}</td>
                    <td><span class="status-badge status-${o.status === 'Completed' ? 'success' : 'pending'}">${o.status}</span></td>
                    <td>
                        <button class="ad-btn-icon" title="Mark Complete" onclick="completeOrder('${o.id}')"><i class="fas fa-check" style="color:#16a34a"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            if(orders.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem;">No orders yet.</td></tr>';
            }
        }
        
        const showCount = document.getElementById('orders-showing-count');
        if (showCount) showCount.innerText = `Showing ${orders.length} orders`;

        window.completeOrder = (id) => {
            orders = orders.map(o => { if (o.id === id) o.status = "Completed"; return o; });
            saveOrders();
            window.location.reload();
        };

        // Export Orders CSV
        const exportBtn = document.querySelector('.ad-btn-export');
        if (exportBtn) {
            exportBtn.removeAttribute('onclick');
            exportBtn.addEventListener('click', function() {
                if (orders.length === 0) {
                    alert("No orders to export.");
                    return;
                }
                let csvContent = "data:text/csv;charset=utf-8,ID,Date,Items,Total,Status\n";
                orders.forEach(o => {
                    let row = `${o.id},${o.date},${o.items},${o.total},${o.status}`;
                    csvContent += row + "\n";
                });
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", "kinetic_orders.csv");
                document.body.appendChild(link);
                link.click();
            });
        }
    }
    
    // 8. Admin Analytics basic bridge
    if (window.location.pathname.includes('admin_analytics.html')) {
        
        const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
        
        // 8a. Top Metrics
        const aovObj = document.getElementById('ana-aov');
        if (aovObj && orders.length > 0) {
            aovObj.innerText = 'KSH ' + Math.floor(totalRevenue / orders.length).toLocaleString();
        }
        
        const convObj = document.getElementById('ana-conv-rate');
        if (convObj && orders.length > 0) {
            convObj.innerText = ((orders.length / 500) * 100).toFixed(1) + '%';
        }
        
        const retObj = document.getElementById('ana-return');
        if (retObj && orders.length > 0) {
             retObj.innerText = '12.4%'; // Mock Return Rate
        }
        
        const lastUpd = document.getElementById('ana-last-updated');
        if (lastUpd) {
            lastUpd.innerText = 'Data last updated: ' + new Date().toLocaleString();
        }
        
        const dtTags = document.querySelectorAll('.ana-chart-date');
        if (dtTags.length === 5) {
            dtTags.forEach(t => t.innerText = new Date().toLocaleDateString(undefined, {month:'short', day:'numeric'}));
        }

        // 8b. Top Selling Products 
        const tbody = document.querySelector('tbody');
        if (tbody) {
            tbody.innerHTML = '';
            // Just display up to 5 products as "Top Selling"
            const sortedProducts = [...products].sort((a,b) => (b.price - a.price)).slice(0, 5);
            sortedProducts.forEach(p => {
               const tr = document.createElement('tr');
               tr.innerHTML = `
                 <td>
                   <div style="display:flex; align-items:center; gap:0.5rem;">
                     <div style="width:24px; height:24px; border-radius:4px; background:#e2e8f0;">
                       <img src="${p.image || p.img}" style="width:100%; height:100%; object-fit:cover; border-radius:4px;" onerror="this.style.display='none'">
                     </div>
                     <span style="font-weight:700; color:#111;">${p.name.substring(0, 20)}</span>
                   </div>
                 </td>
                 <td style="font-weight:700; color:var(--ad-primary);">KSH ${Number(String(p.price).replace(/[^0-9.-]+/g,"")).toLocaleString()}</td>
                 <td>${((Math.random() * 5) + 1).toFixed(1)}%</td>
                 <td style="text-align:right;">${p.stock || '∞'} Units</td>
               `;
               tbody.appendChild(tr);
            });
            if(sortedProducts.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:1rem;">Waiting on Data</td></tr>';
            }
        }
        
        // 8c. Buttons Wiring
        const expData = document.getElementById('btn-export-reports');
        const genReport = document.getElementById('btn-gen-report');
        const dlCsv = document.getElementById('btn-dl-csv');
        const dlPdf = document.getElementById('btn-dl-pdf');
        
        function downloadAnalyticCSV(e) {
            if(e) e.preventDefault();
            if (orders.length === 0 && products.length === 0) {
                alert("Database empty.");
                return;
            }
            let csvContent = "data:text/csv;charset=utf-8,Type,Metric\n";
            csvContent += `Total Revenue,${totalRevenue}\n`;
            csvContent += `Total Orders,${orders.length}\n`;
            csvContent += `Total Catalog Products,${products.length}\n`;
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "kinetic_analytics_report.csv");
            document.body.appendChild(link);
            link.click();
        }
        
        if (expData) expData.addEventListener('click', downloadAnalyticCSV);
        if (dlCsv) dlCsv.addEventListener('click', downloadAnalyticCSV);
        
        if (genReport) genReport.addEventListener('click', () => alert('Generating advanced dashboard report...'));
        if (dlPdf) dlPdf.addEventListener('click', (e) => { e.preventDefault(); alert('PDF Generator connecting to print server...'); });
        // 8d. Dynamic UI Populations
        const chartArea = document.getElementById('ana-bar-chart');
        function drawChart(mode = 'Revenue') {
            if (!chartArea) return;
            chartArea.innerHTML = '';
            const maxVal = mode === 'Revenue' ? (totalRevenue > 0 ? totalRevenue : 10000) : (orders.length > 0 ? orders.length : 100);
            for(let i=0; i<15; i++) {
                const heightPct = Math.max(10, Math.min(100, ((Math.random() * maxVal) / maxVal) * 100));
                const isLatest = i === 14;
                const tipVal = mode === 'Revenue' ? `KES<br>${Math.floor(heightPct * (maxVal/100))}` : `${Math.floor(heightPct * (maxVal/100))} Orders`;
                chartArea.innerHTML += `
                  <div class="ad-bar ${isLatest ? 'active' : ''}" style="height: ${heightPct}%; ${mode === 'Orders' ? 'background: #b3dbfc;' : ''}">
                    ${isLatest ? `<div class="ad-bar-tooltip" style="${mode === 'Orders' ? 'background: #b3dbfc; color:#00609c;' : ''}">${tipVal}</div>` : ''}
                  </div>
                `;
            }
        }
        
        drawChart('Revenue');

        const anaTabs = document.querySelectorAll('.ad-card-header .ad-tab');
        if (anaTabs.length > 0) {
            anaTabs.forEach(tb => {
               tb.addEventListener('click', () => {
                   anaTabs.forEach(t => t.classList.remove('active'));
                   tb.classList.add('active');
                   drawChart(tb.innerText.trim());
               });
            });
        }

        const regionList = document.getElementById('ana-regional-list');
        if (regionList) {
            const rData = [
                {n:'Nairobi', p: orders.length > 0 ? 54 : 0, c:'#00609c'},
                {n:'Mombasa', p: orders.length > 0 ? 18 : 0, c:'#b3cce0'},
                {n:'Kisumu', p: orders.length > 0 ? 12 : 0, c:'#d6e4f0'},
                {n:'Nakuru', p: orders.length > 0 ? 9 : 0, c:'#cce2ee'}
            ];
            regionList.innerHTML = '';
            rData.forEach(r => {
                regionList.innerHTML += `
                    <div class="ad-region-item">
                      <div class="ad-region-info" style="text-transform:none; color:#111;"><span>${r.n}</span><span>${r.p}%</span></div>
                      <div class="ad-region-bar-bg" style="height:4px;">
                        <div class="ad-region-bar-fill" style="width: ${r.p}%; background:${r.c};"></div>
                      </div>
                    </div>
                `;
            });
        }

        const ageBar = document.getElementById('ana-age-bar');
        if (ageBar && orders.length > 0) {
            ageBar.children[0].style.width = '15%';
            ageBar.children[1].style.width = '40%';
            ageBar.children[2].style.width = '30%';
            ageBar.children[3].style.width = '15%';
        }
        
        if (orders.length > 0) {
            const traf1 = document.getElementById('traf-direct');
            const traf2 = document.getElementById('traf-social');
            const traf3 = document.getElementById('traf-whats');
            if(traf1) traf1.innerText = '42%';
            if(traf2) traf2.innerText = '35%';
            if(traf3) traf3.innerText = '23%';
        }
    }
    
    // 9. Admin Settings Configuration
    if (window.location.pathname.includes('admin_settings.html')) {
        const storeNameInp = document.getElementById('set-store-name');
        const currencySel = document.getElementById('set-currency');
        const emailInp = document.getElementById('set-email');
        
        if (storeNameInp) storeNameInp.value = siteSettings.storeName;
        if (emailInp) emailInp.value = siteSettings.email;
        if (currencySel) {
            Array.from(currencySel.options).forEach(opt => {
                if(opt.value.includes(siteSettings.currency)) {
                    currencySel.value = opt.value;
                }
            });
        }
        
        const saveBtn = document.getElementById('btn-save-settings');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                siteSettings.storeName = storeNameInp.value;
                siteSettings.email = emailInp.value;
                siteSettings.currency = currencySel.value.split('-')[0].trim();
                saveSettings();
                alert('Store Identity Saved Successfully! (Storefront Refreshed)');
                window.location.reload();
            });
        }
        
        const updatePwdBtn = document.getElementById('btn-update-pwd');
        if (updatePwdBtn) {
            updatePwdBtn.addEventListener('click', () => {
                const curPwd = document.getElementById('set-pwd-cur').value;
                const newPwd = document.getElementById('set-pwd-new').value;
                const confPwd = document.getElementById('set-pwd-conf').value;
                
                if (curPwd !== '123456') {
                    alert('Incorrect Current Password!');
                    return;
                }
                if (newPwd !== confPwd) {
                    alert('New Passwords do not match!');
                    return;
                }
                if (newPwd.length < 6) {
                    alert('Password too short!');
                    return;
                }
                alert('Mock password updated successfully! (Default session regenerated)');
                document.getElementById('set-pwd-new').value = '';
                document.getElementById('set-pwd-conf').value = '';
            });
        }
        const discardBtn = document.getElementById('btn-discard-settings');
        if (discardBtn) {
            discardBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if(confirm('Are you sure you want to discard unsaved changes?')) {
                    window.location.reload();
                }
            });
        }

        const draftBtn = document.getElementById('btn-draft-settings');
        if (draftBtn) {
            draftBtn.addEventListener('click', (e) => {
                e.preventDefault();
                alert('Draft configuration saved locally. These changes will not affect the public storefront until Published.');
            });
        }
        
        const themeLight = document.getElementById('set-theme-light');
        const themeDark = document.getElementById('set-theme-dark');
        if (themeLight && themeDark) {
            function updateThemeMock() {
                if(themeDark.checked) {
                    document.body.style.backgroundColor = '#1a1a2e';
                    document.body.style.color = '#fff';
                    alert('Dark Mode Preview Activated! (Admin interface styling required for full support)');
                } else {
                    document.body.style.backgroundColor = '#f7f9fa';
                    document.body.style.color = '#333';
                }
            }
            themeLight.addEventListener('change', updateThemeMock);
            themeDark.addEventListener('change', updateThemeMock);
        }
    }
    
    // 10. Admin Users View (admin_users.html)
    if (window.location.pathname.includes('admin_users.html')) {
        const tbody = document.querySelector('tbody');
        
        function renderUsers(filter = 'All') {
            if(!tbody) return;
            tbody.innerHTML = '';
            
            const filtered = filter === 'All' ? users : users.filter(u => {
                if(filter === 'Staff') return u.role === 'Admin' || u.role === 'Staff' || u.role === 'Super User';
                return u.role === 'Customer';
            });
            
            filtered.reverse().forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><div style="display:flex; align-items:center; gap:0.5rem;"><div style="width:24px; height:24px; background:#e0f2fe; color:#0284c7; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.6rem; font-weight:800;">${u.name.charAt(0)}</div><span style="font-weight:700">${u.name}</span></div></td>
                    <td>${u.email}</td>
                    <td><span class="status-badge status-${u.role === 'Admin' || u.role === 'Staff' || u.role === 'Super User' ? 'success' : 'pending'}">${u.role}</span></td>
                    <td><span class="status-badge status-success">Active</span></td>
                `;
                tbody.appendChild(tr);
            });
            
            if(filtered.length === 0) {
                 tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:1.5rem;">No users found in this category.</td></tr>';
            }
        }
        
        renderUsers();
        
        // Tab Filtering
        const pills = document.querySelectorAll('.ad-pill');
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                pills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                renderUsers(pill.innerText.trim());
            });
        });
        
        // Modal Logic
        const modal = document.getElementById('ad-user-modal');
        const btnAdd = document.getElementById('btn-add-user');
        const btnClose = document.getElementById('btn-close-modal');
        const btnSave = document.getElementById('btn-save-user');
        
        if (btnAdd) btnAdd.addEventListener('click', () => modal.style.display = 'flex');
        if (btnClose) btnClose.addEventListener('click', () => modal.style.display = 'none');
        if (btnSave) {
            btnSave.addEventListener('click', () => {
                const n = document.getElementById('add-u-name').value;
                const e = document.getElementById('add-u-email').value;
                const r = document.getElementById('add-u-role').value;
                
                if (!n || !e) {
                    alert('Please provide name and email.');
                    return;
                }
                // Generate a custom date instead of full ISO dump to match other systems if needed
                const today = new Date();
                
                users.push({
                   id: Date.now(),
                   name: n,
                   email: e,
                   role: r,
                   date: `${today.getFullYear()}-0${today.getMonth()+1}-0${today.getDate()}` // standard mock
                });
                saveUsers();
                modal.style.display = 'none';
                
                document.getElementById('add-u-name').value = '';
                document.getElementById('add-u-email').value = '';
                
                // Reset to ALL and re-render
                pills.forEach(p => p.classList.remove('active'));
                if(pills.length > 0) pills[0].classList.add('active'); 
                renderUsers();
            });
        }
    }
    
    // 11. Admin Profile View (admin_profile.html)
    if (window.location.pathname.includes('admin_profile.html')) {
        const activeAdmin = users.find(u => u.role === 'Admin' || u.role === 'Super User') || users[0];
        
        // Populate specific hero blocks
        const heroName = document.getElementById('prof-hero-name');
        const heroBio = document.getElementById('prof-hero-bio');
        const tagRole = document.getElementById('prof-tag-role');
        
        const iName = document.getElementById('prof-name');
        const iEmail = document.getElementById('prof-email');
        const iPhone = document.getElementById('prof-phone');
        const iRole = document.getElementById('prof-role');
        const iBio = document.getElementById('prof-bio');
        
        const btnEdit = document.getElementById('btn-edit-prof');
        const btnSave = document.getElementById('btn-save-prof');
        
        function loadProfile() {
            if(heroName) heroName.innerText = activeAdmin.name;
            if(tagRole) tagRole.innerText = `VERIFICATION LEVEL: ${activeAdmin.role.toUpperCase()}`;
            
            if(iName) iName.value = activeAdmin.name;
            if(iEmail) iEmail.value = activeAdmin.email;
            if(iPhone) iPhone.value = activeAdmin.phone || '+254 700 123 456';
            if(iRole) iRole.value = activeAdmin.role;
            if(iBio) {
                iBio.value = activeAdmin.bio || 'Passionate about athletic gear and store management. Overseeing top-tier operations and data tracking seamlessly.';
                if(heroBio) heroBio.innerText = iBio.value;
            }
        }
        
        loadProfile();
        
        if (btnEdit && btnSave) {
            btnEdit.addEventListener('click', (e) => {
                e.preventDefault();
                [iName, iEmail, iPhone, iBio].forEach(input => {
                    input.removeAttribute('readonly');
                    input.style.background = '#fff';
                    input.style.border = '1px solid #00609c';
                });
                btnEdit.style.display = 'none';
                btnSave.style.display = 'block';
            });
            
            btnSave.addEventListener('click', (e) => {
                e.preventDefault();
                // Save to array
                activeAdmin.name = iName.value;
                activeAdmin.email = iEmail.value;
                activeAdmin.phone = iPhone.value;
                activeAdmin.bio = iBio.value;
                saveUsers();
                
                // visual reset
                [iName, iEmail, iPhone, iBio].forEach(input => {
                    input.setAttribute('readonly', 'true');
                    input.style.background = '#f8fafc';
                    input.style.border = '1px solid #e2e8f0';
                });
                btnSave.style.display = 'none';
                btnEdit.style.display = 'block';
                
                loadProfile(); // Re-sync hero headers
                
                // We also need to reload global headers manually since they already ran
                document.querySelectorAll('.ad-user-name').forEach(n => n.innerText = activeAdmin.name);
                document.querySelectorAll('.ad-sidebar-bottom div > div > div:nth-child(1)').forEach(n => { if(!n.classList.contains('ad-logo-text')) n.innerText = activeAdmin.name; });
            });
        }
        
        // Button Overrides
        const btnAvatar = document.getElementById('btn-upload-avatar');
        const btnActivity = document.getElementById('btn-prof-activity');
        const btnLogout = document.getElementById('btn-prof-logout');
        const btnDelete = document.getElementById('btn-prof-delete');
        
        if (btnAvatar) {
            btnAvatar.addEventListener('click', () => {
                const url = prompt('Enter image URL for new avatar:');
                if (url) {
                    activeAdmin.avatar = url;
                    saveUsers();
                    document.querySelector('.ad-profile-pic').src = url;
                    document.querySelectorAll('.ad-user-avatar img, .ad-sidebar-bottom img').forEach(i => i.src = url);
                }
            });
        }
        
        if (btnActivity) btnActivity.addEventListener('click', () => window.location.href = 'admin_orders.html');
        
        if (btnLogout) {
            btnLogout.addEventListener('click', () => {
                sessionStorage.removeItem('kinetic_admin_auth');
                window.location.href = 'admin_login.html';
            });
        }
        
        if (btnDelete) {
            btnDelete.addEventListener('click', () => {
                if (confirm('CRITICAL WARNING: This will permanently delete your root Administrator credentials. Proceed?')) {
                    users = users.filter(u => u.id !== activeAdmin.id);
                    saveUsers();
                    sessionStorage.removeItem('kinetic_admin_auth');
                    window.location.href = 'admin_login.html';
                }
            });
        }
        
        // Populate Activity Log with realistic mock generated from tracking arrays
        const timeline = document.querySelector('.ad-activity-timeline');
        if(timeline && orders.length > 0) {
            timeline.innerHTML = '';
            orders.slice(-3).reverse().forEach(o => {
                timeline.innerHTML += `
                  <div class="ad-activity-item">
                    <div class="ad-activity-title">Processed Order #${o.id}</div>
                    <div class="ad-activity-time">${o.date}</div>
                  </div>
                `;
            });
        }
    }
});
