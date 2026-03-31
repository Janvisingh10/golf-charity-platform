const supabase = require('../config/supabase');

const getCharities = async (req, res) => {
  try {
    const { search } = req.query;
    let query = supabase.from('charities').select('*').order('name');

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data: charities, error } = await query;
    if (error) return res.status(500).json({ message: 'Error fetching charities' });

    res.json({ charities });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCharityById = async (req, res) => {
  try {
    const { data: charity, error } = await supabase
      .from('charities')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !charity) return res.status(404).json({ message: 'Charity not found' });

    res.json({ charity });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createCharity = async (req, res) => {
  try {
    const { name, description, image_url } = req.body;

    if (!name) return res.status(400).json({ message: 'Charity name is required' });

    const { data: charity, error } = await supabase
      .from('charities')
      .insert([{ name, description, image_url }])
      .select('*')
      .single();

    if (error) return res.status(500).json({ message: 'Error creating charity' });

    res.status(201).json({ message: 'Charity created', charity });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateCharity = async (req, res) => {
  try {
    const { name, description, image_url } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (image_url !== undefined) updates.image_url = image_url;

    const { data: charity, error } = await supabase
      .from('charities')
      .update(updates)
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ message: 'Error updating charity' });

    res.json({ message: 'Charity updated', charity });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteCharity = async (req, res) => {
  try {
    const { error } = await supabase
      .from('charities')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(500).json({ message: 'Error deleting charity' });

    res.json({ message: 'Charity deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const selectCharity = async (req, res) => {
  try {
    const { charity_id, contribution_percentage } = req.body;

    if (!charity_id) return res.status(400).json({ message: 'Charity ID required' });

    const pct = contribution_percentage || 10;
    if (pct < 1 || pct > 100) {
      return res.status(400).json({ message: 'Contribution percentage must be between 1 and 100' });
    }

    const { data: charity } = await supabase
      .from('charities')
      .select('id')
      .eq('id', charity_id)
      .single();

    if (!charity) return res.status(404).json({ message: 'Charity not found' });

    const { error } = await supabase
      .from('users')
      .update({ selected_charity_id: charity_id, contribution_percentage: pct })
      .eq('id', req.user.id);

    if (error) return res.status(500).json({ message: 'Error selecting charity' });

    res.json({ message: 'Charity selected successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCharities, getCharityById, createCharity, updateCharity, deleteCharity, selectCharity };
