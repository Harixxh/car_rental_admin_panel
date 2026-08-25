const { supabase } = require('../../config/supabase');

const getContacts = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('support_contact')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

const createContact = async (req, res, next) => {
    try {
        const { label, email, phone, whatsapp, is_active } = req.body;

        if (!email || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Email and phone are required'
            });
        }

        const { data, error } = await supabase
            .from('support_contact')
            .insert({
                label: label || 'Customer Support',
                email,
                phone,
                whatsapp,
                is_active: is_active !== undefined ? is_active : true
            })
            .select()
            .single();

        if (error) throw error;

        return res.status(201).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

const updateContact = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { label, email, phone, whatsapp, is_active } = req.body;

        const { data, error } = await supabase
            .from('support_contact')
            .update({
                label,
                email,
                phone,
                whatsapp,
                is_active,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

const deleteContact = async (req, res, next) => {
    try {
        const { id } = req.params;

        const { error } = await supabase
            .from('support_contact')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return res.status(200).json({
            success: true,
            message: 'Support contact deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getContacts,
    createContact,
    updateContact,
    deleteContact
};
