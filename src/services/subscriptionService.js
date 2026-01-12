import api from './api';

export const subscriptionService = {
    getAllPlans: async () => {
        const response = await api.get('/user/getall/subscriptions');
        return response.data.plans;
    },

    getUserSubscription: async () => {
        const response = await api.get('/user/subscriptions');
        return response.data.plan;
    },

    checkActiveSubscription: async () => {
        const response = await api.get('/user/check/active/subcription');
        return response.data;
    },

    createOrder: async (planId) => {
        const response = await api.post('/user/plan/create-order', { planId });
        return response.data;
    },

    subscribeToPlan: async (planId, paymentData) => {
        const response = await api.post('/user/plan/subscription', {
            planId,
            ...paymentData
        });
        return response.data;
    },

    cancelSubscription: async (subscriptionId) => {
        const response = await api.put('/user/cancel/subscription', { subscriptionId });
        return response.data;
    },

    activateTrial: async () => {
        const response = await api.post('/user/activate/trial/plan');
        return response.data;
    }
};

export default subscriptionService;
