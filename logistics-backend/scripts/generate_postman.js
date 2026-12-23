const fs = require('fs');
const path = require('path');

const collection = {
  info: {
    name: "Enterprise Logistics Management Platform API",
    description: "Complete API collection for the Enterprise Logistics Management Platform. Multi-modal logistics, international trade, customs, procurement, warehouse, inventory, and billing operations.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [
    {
      key: "baseUrl",
      value: "http://localhost:5001/api/v1",
      type: "string"
    },
    {
      key: "accessToken",
      value: "",
      type: "string"
    }
  ],
  auth: {
    type: "bearer",
    bearer: [
      {
        key: "token",
        value: "{{accessToken}}",
        type: "string"
      }
    ]
  },
  item: [
    {
      name: "1. Authentication",
      item: [
        {
          name: "Login (Super Admin) - Auto-saves Token",
          event: [
            {
              listen: "test",
              script: {
                exec: [
                  "if (pm.response.code === 200) {",
                  "    var json = pm.response.json();",
                  "    if (json.data && json.data.accessToken) {",
                  "        pm.collectionVariables.set('accessToken', json.data.accessToken);",
                  "        console.log('Access token saved to collection variable!');",
                  "    }",
                  "}"
                ],
                type: "text/javascript"
              }
            }
          ],
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "superadmin@logistics.io",
                password: "LogisticsPass2026!"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            }
          }
        },
        {
          name: "Login (Customer)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "customer@logistics.io",
                password: "LogisticsPass2026!"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            }
          }
        },
        {
          name: "Get Current User Profile (/me)",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/auth/me",
              host: ["{{baseUrl}}"],
              path: ["auth", "me"]
            }
          }
        },
        {
          name: "Register New User",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "newuser@example.com",
                password: "Password123!",
                firstName: "Jane",
                lastName: "Doe",
                phoneNumber: "+15551234567"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/auth/register",
              host: ["{{baseUrl}}"],
              path: ["auth", "register"]
            }
          }
        },
        {
          name: "Send OTP",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "superadmin@logistics.io",
                type: "EMAIL_VERIFICATION"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/auth/send-otp",
              host: ["{{baseUrl}}"],
              path: ["auth", "send-otp"]
            }
          }
        },
        {
          name: "Logout",
          request: {
            method: "POST",
            url: {
              raw: "{{baseUrl}}/auth/logout",
              host: ["{{baseUrl}}"],
              path: ["auth", "logout"]
            }
          }
        }
      ]
    },
    {
      name: "2. Shipments & Logistics",
      item: [
        {
          name: "List All Shipments",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/shipments?page=1&limit=10",
              host: ["{{baseUrl}}"],
              path: ["shipments"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "10" },
                { key: "shippingMethod", value: "CONTAINER_FCL", disabled: true },
                { key: "status", value: "IN_TRANSIT", disabled: true }
              ]
            }
          }
        },
        {
          name: "Get Shipment by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/shipments/:id",
              host: ["{{baseUrl}}"],
              path: ["shipments", ":id"],
              variable: [{ key: "id", value: "shipment-uuid-here" }]
            }
          }
        },
        {
          name: "Create Ocean Shipment (FCL)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                shippingMethod: "CONTAINER_FCL",
                originCountry: "CN",
                originCity: "Shenzhen",
                originAddress: "Yantian Port Gate 3",
                destinationCountry: "US",
                destinationCity: "Los Angeles",
                destinationAddress: "Long Beach Pier G",
                totalWeightKg: 22000,
                totalVolumeCbm: 68,
                declaredValue: 95000,
                currency: "USD",
                shippingCost: 3800,
                customsDutyCost: 2100,
                insuranceCost: 350
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/shipments",
              host: ["{{baseUrl}}"],
              path: ["shipments"]
            }
          }
        },
        {
          name: "Create Air Cargo Shipment",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                shippingMethod: "AIR_CARGO",
                originCountry: "DE",
                originCity: "Frankfurt",
                originAddress: "Cargo City South, FRA Airport",
                destinationCountry: "US",
                destinationCity: "New York",
                destinationAddress: "JFK Terminal 8 Cargo",
                totalWeightKg: 850,
                totalVolumeCbm: 4.2,
                declaredValue: 35000,
                currency: "USD",
                shippingCost: 2400
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/shipments",
              host: ["{{baseUrl}}"],
              path: ["shipments"]
            }
          }
        },
        {
          name: "Update Shipment Status",
          request: {
            method: "PATCH",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                status: "IN_TRANSIT",
                location: "Singapore Port Anchor Berth",
                countryCode: "SG",
                description: "Vessel departed transshipment hub on schedule"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/shipments/:id/status",
              host: ["{{baseUrl}}"],
              path: ["shipments", ":id", "status"],
              variable: [{ key: "id", value: "shipment-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "3. Real-Time Tracking (Public)",
      item: [
        {
          name: "Track Ocean Container (TRK-OCN-9021482)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            url: {
              raw: "{{baseUrl}}/tracking/TRK-OCN-9021482",
              host: ["{{baseUrl}}"],
              path: ["tracking", "TRK-OCN-9021482"]
            }
          }
        },
        {
          name: "Track Air Cargo (TRK-AIR-7820145)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            url: {
              raw: "{{baseUrl}}/tracking/TRK-AIR-7820145",
              host: ["{{baseUrl}}"],
              path: ["tracking", "TRK-AIR-7820145"]
            }
          }
        },
        {
          name: "Track Parcel Courier (TRK-PCL-3392108)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            url: {
              raw: "{{baseUrl}}/tracking/TRK-PCL-3392108",
              host: ["{{baseUrl}}"],
              path: ["tracking", "TRK-PCL-3392108"]
            }
          }
        }
      ]
    },
    {
      name: "4. Modal Carriers (Ocean, Air, Parcel)",
      item: [
        {
          name: "Ocean Containers List",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/containers",
              host: ["{{baseUrl}}"],
              path: ["containers"]
            }
          }
        },
        {
          name: "Air Cargo Flights List",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/air-cargo",
              host: ["{{baseUrl}}"],
              path: ["air-cargo"]
            }
          }
        },
        {
          name: "Parcel Couriers List",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/parcels",
              host: ["{{baseUrl}}"],
              path: ["parcels"]
            }
          }
        }
      ]
    },
    {
      name: "5. Warehouses & Inventory",
      item: [
        {
          name: "List Warehouses",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/warehouse",
              host: ["{{baseUrl}}"],
              path: ["warehouse"]
            }
          }
        },
        {
          name: "List Inventory Stock",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/inventory",
              host: ["{{baseUrl}}"],
              path: ["inventory"]
            }
          }
        },
        {
          name: "Get Low Stock Alerts",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/inventory/alerts/low-stock",
              host: ["{{baseUrl}}"],
              path: ["inventory", "alerts", "low-stock"]
            }
          }
        },
        {
          name: "Record Stock Movement",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                inventoryItemId: "inventory-item-uuid",
                movementType: "STOCK_IN",
                quantity: 50,
                referenceType: "PO",
                referenceId: "PO-2026-104928",
                notes: "Restock received from Supplier"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/inventory/movements",
              host: ["{{baseUrl}}"],
              path: ["inventory", "movements"]
            }
          }
        }
      ]
    },
    {
      name: "6. Procurement & Purchase Orders",
      item: [
        {
          name: "List Purchase Orders",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/procurement/orders",
              host: ["{{baseUrl}}"],
              path: ["procurement", "orders"]
            }
          }
        },
        {
          name: "Get PO by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/procurement/orders/:id",
              host: ["{{baseUrl}}"],
              path: ["procurement", "orders", ":id"],
              variable: [{ key: "id", value: "po-uuid-here" }]
            }
          }
        },
        {
          name: "Update PO Status (Approve / Reject)",
          request: {
            method: "PATCH",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                status: "APPROVED",
                comment: "Authorized by procurement manager"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/procurement/orders/:id/status",
              host: ["{{baseUrl}}"],
              path: ["procurement", "orders", ":id", "status"],
              variable: [{ key: "id", value: "po-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "7. Products & Catalog",
      item: [
        {
          name: "List Products",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/products",
              host: ["{{baseUrl}}"],
              path: ["products"]
            }
          }
        },
        {
          name: "Get Product by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/products/:id",
              host: ["{{baseUrl}}"],
              path: ["products", ":id"],
              variable: [{ key: "id", value: "product-uuid-here" }]
            }
          }
        },
        {
          name: "Create Product",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                sku: "SKU-SOLAR-GATEWAY-2026",
                name: "Rugged Solar Container Sensor Hub",
                hsCode: "8517.62.00",
                weightKg: 1.2,
                costPrice: 65,
                sellingPrice: 155,
                description: "IP68 water resistant GPS + BLE telematics hub"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/products",
              host: ["{{baseUrl}}"],
              path: ["products"]
            }
          }
        }
      ]
    },
    {
      name: "8. Customers",
      item: [
        {
          name: "List Customers",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/customers",
              host: ["{{baseUrl}}"],
              path: ["customers"]
            }
          }
        },
        {
          name: "Get Customer by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/customers/:id",
              host: ["{{baseUrl}}"],
              path: ["customers", ":id"],
              variable: [{ key: "id", value: "customer-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "9. Suppliers",
      item: [
        {
          name: "List Suppliers",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/suppliers",
              host: ["{{baseUrl}}"],
              path: ["suppliers"]
            }
          }
        },
        {
          name: "Get Supplier by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/suppliers/:id",
              host: ["{{baseUrl}}"],
              path: ["suppliers", ":id"],
              variable: [{ key: "id", value: "supplier-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "10. Vendors & Subscriptions",
      item: [
        {
          name: "List Vendors",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/vendors",
              host: ["{{baseUrl}}"],
              path: ["vendors"]
            }
          }
        },
        {
          name: "List Subscription Plans",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/subscriptions/plans",
              host: ["{{baseUrl}}"],
              path: ["subscriptions", "plans"]
            }
          }
        }
      ]
    },
    {
      name: "11. Customs & Trade (Import/Export)",
      item: [
        {
          name: "List Import Declarations",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/import/declarations",
              host: ["{{baseUrl}}"],
              path: ["import", "declarations"]
            }
          }
        },
        {
          name: "List Export Declarations",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/export/declarations",
              host: ["{{baseUrl}}"],
              path: ["export", "declarations"]
            }
          }
        }
      ]
    },
    {
      name: "12. Documents Repository",
      item: [
        {
          name: "List Documents",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/documents",
              host: ["{{baseUrl}}"],
              path: ["documents"]
            }
          }
        },
        {
          name: "Get Document by ID",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/documents/:id",
              host: ["{{baseUrl}}"],
              path: ["documents", ":id"],
              variable: [{ key: "id", value: "document-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "13. Billing & Invoices",
      item: [
        {
          name: "List Invoices",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/billing",
              host: ["{{baseUrl}}"],
              path: ["billing"]
            }
          }
        },
        {
          name: "Record Payment on Invoice",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                amount: 5092.5,
                paymentMethod: "BANK_TRANSFER",
                transactionRef: "TXN-MANUAL-2026-99"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/billing/:id/payments",
              host: ["{{baseUrl}}"],
              path: ["billing", ":id", "payments"],
              variable: [{ key: "id", value: "invoice-uuid-here" }]
            }
          }
        }
      ]
    },
    {
      name: "14. Reports & Metrics",
      item: [
        {
          name: "Get Dashboard Executive KPIs",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/reports/dashboard-metrics",
              host: ["{{baseUrl}}"],
              path: ["reports", "dashboard-metrics"]
            }
          }
        }
      ]
    },
    {
      name: "15. Notifications",
      item: [
        {
          name: "List User Notifications",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/notifications",
              host: ["{{baseUrl}}"],
              path: ["notifications"]
            }
          }
        },
        {
          name: "Mark All Notifications As Read",
          request: {
            method: "PATCH",
            url: {
              raw: "{{baseUrl}}/notifications/read-all",
              host: ["{{baseUrl}}"],
              path: ["notifications", "read-all"]
            }
          }
        }
      ]
    },
    {
      name: "16. User Management & RBAC",
      item: [
        {
          name: "List Users (Admin)",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/users",
              host: ["{{baseUrl}}"],
              path: ["users"]
            }
          }
        },
        {
          name: "List System Roles",
          request: {
            method: "GET",
            url: {
              raw: "{{baseUrl}}/roles",
              host: ["{{baseUrl}}"],
              path: ["roles"]
            }
          }
        }
      ]
    }
  ]
};

const outputPath = path.resolve(__dirname, '../enterprise_logistics.postman_collection.json');
fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2));
console.log('Postman collection generated at:', outputPath);

