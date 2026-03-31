const supabase = require('../config/supabase');

const getSubscription = async (req, res) => {
  try {
    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      return res.status(500).json({ message: 'Error fetching subscription' });
    }

    res.json({ subscription: subscription || null });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const activateSubscription = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['monthly', 'yearly'].includes(plan)) {
      return res.status(400).json({ message: 'Invalid plan. Choose monthly or yearly.' });
    }

    const start_date = new Date().toISOString();
    const end_date = plan === 'monthly'
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    // Cancel existing active subscriptions
    await supabase
      .from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('user_id', req.user.id)
      .eq('status', 'active');

    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .insert([{
        user_id: req.user.id,
        plan,
        status: 'active',
        start_date,
        end_date
      }])
      .select('*')
      .single();

    if (error) {
      console.error('Subscription error:', error);
      return res.status(500).json({ message: 'Error activating subscription' });
    }

    res.status(201).json({ message: 'Subscription activated successfully', subscription });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const { data: subscription, error: fetchError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .single();

    if (fetchError || !subscription) {
      return res.status(404).json({ message: 'No active subscription found' });
    }

    const { error } = await supabase
      .from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('id', subscription.id);

    if (error) return res.status(500).json({ message: 'Error cancelling subscription' });

    res.json({ message: 'Subscription cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllSubscriptions = async (req, res) => {
  try {
    const { data: subscriptions, error } = await supabase
      .from('subscriptions')
      .select('*, users(name, email)')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: 'Error fetching subscriptions' });

    res.json({ subscriptions });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getSubscription, activateSubscription, cancelSubscription, getAllSubscriptions };
