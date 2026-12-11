class CustomerContext {
    constructor({ customerId, name, planTier, accountBalance }) {
        this.customerId = customerId;
        this.name = name;
        this.planTier = planTier;
        this.accountBalance = accountBalance;
    }
}

const CUSTOMER_DB = {
    'CUST-4521': { name: 'Imtiyaz', planTier: 'Pro', accountBalance: 42.5 },
    'CUST-9981': { name: 'Riya', planTier: 'Free', accountBalance: 0 },
};

function loadCustomerContext(customerId) {
    const record = CUSTOMER_DB[customerId];
    if (!record) {
        throw new Error(`No customer found for id: ${customerId}`);
    }
    return new CustomerContext({ customerId, ...record });
}

export { CustomerContext, loadCustomerContext };