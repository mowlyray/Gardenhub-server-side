const express = require('express');
const cors = require('cors');
 require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json())


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.cluq4ak.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    ///await client.connect();

     const db = client.db("gardenHub");
    const tipsCollection = db.collection("tips");

    // POST
    app.post('/api/tips', async (req, res) => {
      const tip = req.body;
      const result = await tipsCollection.insertOne(tip);
      res.send({ insertedId: result.insertedId });
    });

    //  GET 
    app.get('/api/tips', async (req, res) => {
      const result = await tipsCollection.find().toArray();
      res.send(result);
    });

    app.get('/api/tips/public', async (req, res) => {
    const result = await tipsCollection.find({ availability: "Public" }).toArray();
    res.send(result);
    });

    // trendingtips
    app.get('/api/tips/trending', async (req, res) => {
   try {
    const trendingTips = await tipsCollection
      .find({ availability: 'Public' }) 
      .sort({ createdAt: -1 })          
      .limit(6)                        
      .toArray();

    res.send(trendingTips);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch trending tips' });
  }
});

// tipdetails
const { ObjectId } = require('mongodb'); 

app.get('/api/tips/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const tip = await tipsCollection.findOne({ _id: new ObjectId(id) });

    if (!tip) {
      return res.status(404).send({ error: 'Tip not found' });
    }

    res.send(tip);
  } catch (error) {
    console.error('Error fetching tip:', error);
    res.status(500).send({ error: 'Internal Server Error' });
  }
});

app.get('/api/tips', async (req, res) => {
  
  try {
    const tip = await tipsCollection.find().toArray();

    if (!tip) {
      return res.status(404).send({ error: 'Tip not found' });
    }

    res.send(tip);
  } catch (error) {
    console.error('Error fetching tip:', error);
    res.status(500).send({ error: 'Internal Server Error' });
  }
});


// PUT route: update like count
app.put('/api/tips/like/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await tipsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { totalLiked: 1 } } 
    );
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: 'Failed to like the tip.' });
  }
});

//my-tips page

app.get('/api/tips/user/:email', async (req, res) => {
  const { email } = req.params;
  const tips = await tipsCollection.find({ userEmail: email }).toArray();
  res.send(tips);
});
app.delete('/api/tips/:id', async (req, res) => {
  const { id } = req.params;
  const result = await tipsCollection.deleteOne({ _id: new ObjectId(id) });
  res.send(result);
});
app.put('/api/tips/:id', async (req, res) => {
  const { id } = req.params;
  const { _id, ...updateFields } = req.body;
  const updatedTip = req.body;

  const result = await tipsCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateFields }
  );
  res.send(result);
});

//Featured garden
app.get('/api/gardeners/active', async (req, res) => {
  try {
    const result = await client
      .db('gardeningApp')
      .collection('gardeners')
      .find({ status: 'active' })
      .limit(6)
      .toArray();

    res.send(result);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});
//explore garden

app.get('/api/gardeners', async (req, res) => {
  const gardeners = await client
    .db('gardeningApp')
    .collection('gardeners')
    .find()
    .toArray();
  res.send(gardeners);
});



    // Send a ping to confirm a successful connection
    //await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Gardening server is on')
});

app.listen(port, () => {
    console.log(`Gardening server is running on port ${port}`)
})