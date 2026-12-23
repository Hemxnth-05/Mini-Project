/**
 * ShopMart District & Mysuru Taluk Sales Analytics Module
 * Tracks which product sells the most in each district and Mysuru taluk
 * (including T. Narasipura), persists live orders in localStorage, and
 * integrates directly with checkout.html.
 */
(function (window) {
    'use strict';

    var STORAGE_KEY = 'shopmart_district_sales_v1';

    var PRODUCTS = [
        { name: 'Apple Macbook Pro MQ032', category: 'Laptops', price: 85999 },
        { name: 'Sony Smart TV - 2015', category: 'TV & Multimedia', price: 54999 },
        { name: 'Apple iPhone XR 64GB', category: 'Mobile Phones', price: 47999 },
        { name: 'Samsung Smart Mobile', category: 'Mobile Phones', price: 21999 },
        { name: 'JBL Portable Speaker', category: 'Speakers', price: 6499 },
        { name: 'Boat Wireless Headphones', category: 'Headphones', price: 2499 },
        { name: 'Mi Smart Band 3', category: 'Wearables', price: 1999 },
        { name: 'Fully Automatic Washing Machine', category: 'Home Appliances', price: 26999 }
    ];

    var LOCATIONS = [
        // Mysuru District Taluks (including T. Narasipura)
        { name: 'T. Narasipura', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'Mysuru City', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'Nanjangud', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'Hunsur', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'K.R. Nagar', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'H.D. Kote', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },
        { name: 'Periyapatna', group: 'mysuru-taluk', label: 'Mysuru Taluk', parent: 'Mysuru' },

        // Major Karnataka Districts
        { name: 'Mandya', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Chamarajanagar', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Hassan', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Kodagu', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Bengaluru Urban', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Tumakuru', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Dakshina Kannada', group: 'district', label: 'District', parent: 'Karnataka' },
        { name: 'Mumbai City', group: 'district', label: 'District', parent: 'Maharashtra' },
        { name: 'Pune', group: 'district', label: 'District', parent: 'Maharashtra' },
        { name: 'Chennai', group: 'district', label: 'District', parent: 'Tamil Nadu' },
        { name: 'Madurai', group: 'district', label: 'District', parent: 'Tamil Nadu' },
        { name: 'Ernakulam', group: 'district', label: 'District', parent: 'Kerala' },
        { name: 'Thiruvananthapuram', group: 'district', label: 'District', parent: 'Kerala' },
        { name: 'Hyderabad', group: 'district', label: 'District', parent: 'Telangana' },
        { name: 'Warangal', group: 'district', label: 'District', parent: 'Telangana' },
        { name: 'Nizamabad', group: 'district', label: 'District', parent: 'Telangana' }
    ];

    // Seed matrix: location -> { productName: unitsSold }
    var SEED_SALES = {
        'T. Narasipura': {
            'Samsung Smart Mobile': 68,
            'Boat Wireless Headphones': 42,
            'Mi Smart Band 3': 31,
            'JBL Portable Speaker': 25,
            'Sony Smart TV - 2015': 19,
            'Fully Automatic Washing Machine': 16,
            'Apple iPhone XR 64GB': 11,
            'Apple Macbook Pro MQ032': 7
        },
        'Mysuru City': {
            'Apple Macbook Pro MQ032': 84,
            'Apple iPhone XR 64GB': 76,
            'Sony Smart TV - 2015': 62,
            'Boat Wireless Headphones': 58,
            'Samsung Smart Mobile': 51,
            'Mi Smart Band 3': 45,
            'JBL Portable Speaker': 38,
            'Fully Automatic Washing Machine': 29
        },
        'Nanjangud': {
            'Sony Smart TV - 2015': 54,
            'Samsung Smart Mobile': 41,
            'Fully Automatic Washing Machine': 33,
            'Boat Wireless Headphones': 26,
            'JBL Portable Speaker': 20,
            'Mi Smart Band 3': 18,
            'Apple iPhone XR 64GB': 12,
            'Apple Macbook Pro MQ032': 8
        },
        'Hunsur': {
            'Boat Wireless Headphones': 49,
            'Samsung Smart Mobile': 37,
            'Mi Smart Band 3': 29,
            'JBL Portable Speaker': 24,
            'Sony Smart TV - 2015': 17,
            'Fully Automatic Washing Machine': 14,
            'Apple iPhone XR 64GB': 9,
            'Apple Macbook Pro MQ032': 6
        },
        'K.R. Nagar': {
            'Fully Automatic Washing Machine': 44,
            'Sony Smart TV - 2015': 35,
            'Samsung Smart Mobile': 30,
            'JBL Portable Speaker': 19,
            'Boat Wireless Headphones': 17,
            'Mi Smart Band 3': 15,
            'Apple iPhone XR 64GB': 8,
            'Apple Macbook Pro MQ032': 5
        },
        'H.D. Kote': {
            'JBL Portable Speaker': 41,
            'Samsung Smart Mobile': 32,
            'Boat Wireless Headphones': 24,
            'Mi Smart Band 3': 21,
            'Sony Smart TV - 2015': 14,
            'Fully Automatic Washing Machine': 11,
            'Apple iPhone XR 64GB': 7,
            'Apple Macbook Pro MQ032': 4
        },
        'Periyapatna': {
            'Mi Smart Band 3': 46,
            'Samsung Smart Mobile': 34,
            'Boat Wireless Headphones': 27,
            'JBL Portable Speaker': 18,
            'Sony Smart TV - 2015': 15,
            'Fully Automatic Washing Machine': 13,
            'Apple iPhone XR 64GB': 7,
            'Apple Macbook Pro MQ032': 5
        },
        'Mandya': {
            'Samsung Smart Mobile': 92,
            'Sony Smart TV - 2015': 64,
            'Fully Automatic Washing Machine': 48,
            'Boat Wireless Headphones': 43,
            'JBL Portable Speaker': 34,
            'Mi Smart Band 3': 29,
            'Apple iPhone XR 64GB': 22,
            'Apple Macbook Pro MQ032': 15
        },
        'Chamarajanagar': {
            'Boat Wireless Headphones': 53,
            'Samsung Smart Mobile': 46,
            'JBL Portable Speaker': 31,
            'Sony Smart TV - 2015': 26,
            'Mi Smart Band 3': 23,
            'Fully Automatic Washing Machine': 19,
            'Apple iPhone XR 64GB': 10,
            'Apple Macbook Pro MQ032': 6
        },
        'Hassan': {
            'Sony Smart TV - 2015': 78,
            'Samsung Smart Mobile': 63,
            'Fully Automatic Washing Machine': 52,
            'Apple iPhone XR 64GB': 34,
            'Boat Wireless Headphones': 31,
            'JBL Portable Speaker': 27,
            'Mi Smart Band 3': 24,
            'Apple Macbook Pro MQ032': 18
        },
        'Kodagu': {
            'JBL Portable Speaker': 64,
            'Boat Wireless Headphones': 48,
            'Apple iPhone XR 64GB': 39,
            'Mi Smart Band 3': 35,
            'Samsung Smart Mobile': 29,
            'Apple Macbook Pro MQ032': 24,
            'Sony Smart TV - 2015': 18,
            'Fully Automatic Washing Machine': 12
        },
        'Bengaluru Urban': {
            'Apple iPhone XR 64GB': 142,
            'Apple Macbook Pro MQ032': 128,
            'Boat Wireless Headphones': 105,
            'Mi Smart Band 3': 94,
            'Sony Smart TV - 2015': 88,
            'JBL Portable Speaker': 79,
            'Samsung Smart Mobile': 74,
            'Fully Automatic Washing Machine': 61
        },
        'Tumakuru': {
            'Fully Automatic Washing Machine': 69,
            'Samsung Smart Mobile': 58,
            'Sony Smart TV - 2015': 47,
            'Boat Wireless Headphones': 36,
            'Mi Smart Band 3': 28,
            'JBL Portable Speaker': 25,
            'Apple iPhone XR 64GB': 19,
            'Apple Macbook Pro MQ032': 14
        },
        'Dakshina Kannada': {
            'Apple Macbook Pro MQ032': 91,
            'Apple iPhone XR 64GB': 78,
            'Sony Smart TV - 2015': 61,
            'JBL Portable Speaker': 52,
            'Boat Wireless Headphones': 49,
            'Samsung Smart Mobile': 44,
            'Mi Smart Band 3': 39,
            'Fully Automatic Washing Machine': 33
        }
    };

    function getProductMeta(productName) {
        var normalized = String(productName || '').trim().toLowerCase();
        for (var i = 0; i < PRODUCTS.length; i++) {
            if (PRODUCTS[i].name.toLowerCase() === normalized) {
                return PRODUCTS[i];
            }
        }
        return { name: String(productName || 'Other Product').trim(), category: 'General', price: 0 };
    }

    function getLocationMeta(locationName) {
        var normalized = String(locationName || '').trim().toLowerCase();
        for (var i = 0; i < LOCATIONS.length; i++) {
            if (LOCATIONS[i].name.toLowerCase() === normalized) {
                return LOCATIONS[i];
            }
        }
        return null;
    }

    function buildSeedRecords() {
        var records = [];
        Object.keys(SEED_SALES).forEach(function (locName) {
            var locMeta = getLocationMeta(locName);
            var productMap = SEED_SALES[locName];
            Object.keys(productMap).forEach(function (prodName) {
                var qty = productMap[prodName];
                var prodMeta = getProductMeta(prodName);
                records.push({
                    district: locName,
                    group: locMeta ? locMeta.group : 'district',
                    product: prodMeta.name,
                    category: prodMeta.category,
                    quantity: qty,
                    unitPrice: prodMeta.price,
                    revenue: qty * prodMeta.price,
                    source: 'seed',
                    timestamp: 'Sample Baseline'
                });
            });
        });
        return records;
    }

    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                var seed = buildSeedRecords();
                saveState(seed);
                return seed;
            }
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                var fallback = buildSeedRecords();
                saveState(fallback);
                return fallback;
            }
            return parsed;
        } catch (err) {
            return buildSeedRecords();
        }
    }

    function saveState(records) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        } catch (err) {
            // Ignore storage errors on restricted origins
        }
    }

    function formatINR(value) {
        var num = Number(value) || 0;
        try {
            return '₹' + num.toLocaleString('en-IN');
        } catch (err) {
            return '₹' + Math.round(num);
        }
    }

    function getLocations(regionFilter) {
        if (!regionFilter || regionFilter === 'all') {
            return LOCATIONS.slice();
        }
        return LOCATIONS.filter(function (loc) {
            return loc.group === regionFilter;
        });
    }

    function getProducts() {
        return PRODUCTS.slice();
    }

    function getAllRecords() {
        return loadState();
    }

    function recordSale(details) {
        if (!details || !details.district || !details.product) {
            return null;
        }
        var districtName = String(details.district).trim();
        var prodMeta = getProductMeta(details.product);
        var qty = Math.max(1, parseInt(details.quantity, 10) || 1);
        var unitPrice = Number(details.unitPrice);
        if (!(unitPrice > 0)) {
            unitPrice = prodMeta.price || 1000;
        }
        var locMeta = getLocationMeta(districtName);
        var records = loadState();
        var entry = {
            district: districtName,
            group: locMeta ? locMeta.group : 'district',
            product: prodMeta.name,
            category: prodMeta.category,
            quantity: qty,
            unitPrice: unitPrice,
            revenue: qty * unitPrice,
            source: details.source || 'live',
            trackingId: details.trackingId || '',
            timestamp: new Date().toLocaleString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        records.push(entry);
        saveState(records);
        return entry;
    }

    function resetData() {
        var seed = buildSeedRecords();
        saveState(seed);
        return seed;
    }

    function aggregateByLocation(regionFilter) {
        var records = loadState();
        var locMap = {};

        LOCATIONS.forEach(function (loc) {
            if (!regionFilter || regionFilter === 'all' || loc.group === regionFilter) {
                locMap[loc.name] = {
                    district: loc.name,
                    group: loc.group,
                    label: loc.label,
                    parent: loc.parent,
                    totalUnits: 0,
                    totalRevenue: 0,
                    products: {}
                };
            }
        });

        records.forEach(function (rec) {
            var group = rec.group || 'district';
            if (regionFilter && regionFilter !== 'all' && group !== regionFilter) {
                return;
            }
            if (!locMap[rec.district]) {
                var meta = getLocationMeta(rec.district);
                locMap[rec.district] = {
                    district: rec.district,
                    group: meta ? meta.group : group,
                    label: meta ? meta.label : 'District',
                    parent: meta ? meta.parent : 'Karnataka',
                    totalUnits: 0,
                    totalRevenue: 0,
                    products: {}
                };
            }
            var bucket = locMap[rec.district];
            var qty = Number(rec.quantity) || 0;
            var rev = Number(rec.revenue) || (qty * (Number(rec.unitPrice) || 0));
            bucket.totalUnits += qty;
            bucket.totalRevenue += rev;
            if (!bucket.products[rec.product]) {
                bucket.products[rec.product] = {
                    product: rec.product,
                    category: rec.category || getProductMeta(rec.product).category,
                    units: 0,
                    revenue: 0
                };
            }
            bucket.products[rec.product].units += qty;
            bucket.products[rec.product].revenue += rev;
        });

        return Object.keys(locMap).map(function (locName) {
            var bucket = locMap[locName];
            var rankedProducts = Object.keys(bucket.products).map(function (pName) {
                return bucket.products[pName];
            }).sort(function (a, b) {
                if (b.units !== a.units) {
                    return b.units - a.units;
                }
                return b.revenue - a.revenue;
            });

            var topProduct = rankedProducts[0] || null;
            var runnerUp = rankedProducts[1] || null;
            return {
                district: bucket.district,
                group: bucket.group,
                label: bucket.label,
                parent: bucket.parent,
                totalUnits: bucket.totalUnits,
                totalRevenue: bucket.totalRevenue,
                topProduct: topProduct,
                topSharePct: (topProduct && bucket.totalUnits > 0)
                    ? Math.round((topProduct.units / bucket.totalUnits) * 100)
                    : 0,
                runnerUp: runnerUp,
                rankedProducts: rankedProducts
            };
        }).sort(function (a, b) {
            return b.totalUnits - a.totalUnits;
        });
    }

    function getSummary(regionFilter) {
        var districtSummaries = aggregateByLocation(regionFilter);
        var totalUnits = 0;
        var totalRevenue = 0;
        var productTotals = {};

        districtSummaries.forEach(function (d) {
            totalUnits += d.totalUnits;
            totalRevenue += d.totalRevenue;
            d.rankedProducts.forEach(function (p) {
                if (!productTotals[p.product]) {
                    productTotals[p.product] = { product: p.product, category: p.category, units: 0, revenue: 0 };
                }
                productTotals[p.product].units += p.units;
                productTotals[p.product].revenue += p.revenue;
            });
        });

        var rankedGlobalProducts = Object.keys(productTotals).map(function (k) {
            return productTotals[k];
        }).sort(function (a, b) {
            return b.units - a.units;
        });

        var liveCount = loadState().filter(function (r) {
            return r.source !== 'seed' && (!regionFilter || regionFilter === 'all' || r.group === regionFilter);
        }).length;

        return {
            totalLocations: districtSummaries.length,
            totalUnits: totalUnits,
            totalRevenue: totalRevenue,
            topDistrict: districtSummaries[0] || null,
            topProductOverall: rankedGlobalProducts[0] || null,
            rankedGlobalProducts: rankedGlobalProducts,
            districts: districtSummaries,
            liveOrdersCount: liveCount
        };
    }

    function getDistrictBreakdown(locationName) {
        var all = aggregateByLocation('all');
        var target = String(locationName || '').trim().toLowerCase();
        for (var i = 0; i < all.length; i++) {
            if (all[i].district.toLowerCase() === target) {
                return all[i];
            }
        }
        return all[0] || null;
    }

    function getProductTopDistricts(productName, regionFilter) {
        var districts = aggregateByLocation(regionFilter);
        var target = String(productName || '').trim().toLowerCase();
        var results = [];

        districts.forEach(function (d) {
            var found = null;
            for (var i = 0; i < d.rankedProducts.length; i++) {
                if (d.rankedProducts[i].product.toLowerCase() === target) {
                    found = d.rankedProducts[i];
                    break;
                }
            }
            var units = found ? found.units : 0;
            var revenue = found ? found.revenue : 0;
            results.push({
                district: d.district,
                label: d.label,
                group: d.group,
                units: units,
                revenue: revenue,
                districtSharePct: d.totalUnits > 0 ? Math.round((units / d.totalUnits) * 100) : 0,
                isTopInDistrict: Boolean(d.topProduct && d.topProduct.product.toLowerCase() === target)
            });
        });

        return results.sort(function (a, b) {
            return b.units - a.units;
        });
    }

    window.ShopMartDistrictSales = {
        getLocations: getLocations,
        getProducts: getProducts,
        getProductMeta: getProductMeta,
        getLocationMeta: getLocationMeta,
        getAllRecords: getAllRecords,
        recordSale: recordSale,
        resetData: resetData,
        getSummary: getSummary,
        getDistrictBreakdown: getDistrictBreakdown,
        getProductTopDistricts: getProductTopDistricts,
        formatINR: formatINR
    };
})(window);
