const supabase = require('../config/supabase');

const getWinners = async (req, res) => {
  try {
    const { data: winners, error } = await supabase
      .from('winners')
      .select('*, users(name, email), draws(numbers, draw_date)')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: 'Error fetching winners' });

    res.json({ winners });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyWinnings = async (req, res) => {
  try {
    const { data: winners, error } = await supabase
      .from('winners')
      .select('*, draws(numbers, draw_date)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: 'Error fetching winnings' });

    res.json({ winners });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const submitProof = async (req, res) => {
  try {
    const { winner_id, proof_image } = req.body;

    if (!winner_id || !proof_image) {
      return res.status(400).json({ message: 'Winner ID and proof image URL required' });
    }

    const { data: winner } = await supabase
      .from('winners')
      .select('*')
      .eq('id', winner_id)
      .eq('user_id', req.user.id)
      .single();

    if (!winner) return res.status(404).json({ message: 'Winner record not found' });

    const { data: updated, error } = await supabase
      .from('winners')
      .update({ proof_image, payment_status: 'pending' })
      .eq('id', winner_id)
      .select('*')
      .single();

    if (error) return res.status(500).json({ message: 'Error submitting proof' });

    res.json({ message: 'Proof submitted successfully', winner: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyWinner = async (req, res) => {
  try {
    const { winner_id, action } = req.body;

    if (!winner_id || !action) {
      return res.status(400).json({ message: 'Winner ID and action required' });
    }

    if (!['approved', 'rejected', 'paid'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Use: approved, rejected, or paid' });
    }

    const { data: winner, error } = await supabase
      .from('winners')
      .update({ payment_status: action })
      .eq('id', winner_id)
      .select('*, users(name, email)')
      .single();

    if (error) return res.status(500).json({ message: 'Error updating winner status' });

    res.json({ message: `Winner status updated to ${action}`, winner });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getWinners, getMyWinnings, submitProof, verifyWinner };
