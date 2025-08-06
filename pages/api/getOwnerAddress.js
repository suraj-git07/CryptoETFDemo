export default function handler(req, res) {
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }
    
    const ownerAddress = process.env.NEXT_PUBLIC_CONTRACT_OWNER_ADDRESS;
    
    if (!ownerAddress) {
      return res.status(500).json({ message: 'Owner address not configured' });
    }
    
    return res.status(200).json({ ownerAddress });
  }