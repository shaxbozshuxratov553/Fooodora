const DONATE_CONFIG = {
  min: 1000,
  max: 10000000,

  createOrderUrl: "http://localhost:3000/api/donations",
  verifyUrl: "",
  returnUrl: "",

  click: {
    enabled: false,
    merchantId: "",
    serviceId: ""
  },

  payme: {
    enabled: false,
    merchantId: "",
    accountField: "order_id",
    test: true
  }
};