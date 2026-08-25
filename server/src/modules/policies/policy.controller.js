const { supabase } = require('../../config/supabase');

const getAllPolicies = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('policies')
            .select('*')
            .order('policy_type', { ascending: true });

        if (error) throw error;

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

const getPolicyByType = async (req, res, next) => {
    try {
        const { policy_type } = req.params;
        const { data, error } = await supabase
            .from('policies')
            .select('*')
            .eq('policy_type', policy_type)
            .maybeSingle();

        if (error) throw error;

        return res.status(200).json({
            success: true,
            data: data || null
        });
    } catch (error) {
        next(error);
    }
};

const upsertPolicy = async (req, res, next) => {
    try {
        const { policy_type } = req.params;
        const { title, content, is_published } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required'
            });
        }

        const { data, error } = await supabase
            .from('policies')
            .upsert({
                policy_type,
                title,
                content,
                is_published: is_published !== undefined ? is_published : true,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'policy_type'
            })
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

module.exports = {
    getAllPolicies,
    getPolicyByType,
    upsertPolicy
};
