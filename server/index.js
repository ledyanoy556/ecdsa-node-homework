const express = require("express");
const cors = require("cors");

const { keccak256 } = require("ethereum-cryptography/keccak.js");
const { secp256k1 } = require("ethereum-cryptography/secp256k1");
const { utf8ToBytes } = require("ethereum-cryptography/utils");

const app = express();
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {
  "02f1be6cc3da504ec0b7c57391b0bf665da63c51beeae7591794da197240f9ce6d": 100,
  "02ade17fa13720d121727a5ec089fe34feb7d86a62aea86cfc290b0d22296cd82b": 50,
  "039153490f87d2acece6aa59d99d03ea4e9c9d3ee4262f4abd7d733f26aac4f03d": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const { sender, recipient, amount, hexSign } = req.body;

  // чистая транзакция без подписи
  const transactionData = { sender, recipient, amount };

  // хэшируем
  const message = JSON.stringify(transactionData);
  const msgHash = keccak256(utf8ToBytes(message));

  // проверка подписи
  const isSigned = secp256k1.verify(hexSign, msgHash, sender);
  console.log("Is signed: ", isSigned);

  if (isSigned) {
    setInitialBalance(sender);
    setInitialBalance(recipient);

    if (balances[sender] < amount) {
      res.status(400).send({ message: "Not enough funds!" });
    } else {
      balances[sender] -= amount;
      balances[recipient] += amount;
      res.send({ balance: balances[sender] });
    }
  } else {
    res.status(400).send({ message: "Not signed!" });
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});

function setInitialBalance(address) {
  if (!balances[address]) {
    balances[address] = 0;
  }
}
