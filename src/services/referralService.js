import api from './api';

export const referralService = {
    getReferralCode: async () => {
        const response = await api.get('/user/referal/code');
        return response.data;
    },

    getUserEarnings: async () => {
        const response = await api.get('/get/userearnigs/referrals');
        return response.data;
    },

    // If you need to build the tree or search for referred users
    getReferralTree: async (userId) => {
        // This might need a new mobile endpoint or use the generic one if compatible
        const response = await api.get(`/admin/user/tree/level/${userId}`);
        return response.data;
    }
};

export default referralService;
