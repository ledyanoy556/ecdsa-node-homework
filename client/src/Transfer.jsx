import { useState } from "react";
import server from "./server";

import { keccak256 } from "ethereum-cryptography/keccak.js";
import * as secp from "ethereum-cryptography/secp256k1";
import { utf8ToBytes } from "ethereum-cryptography/utils";

function Transfer({ address, setBalance, privateKey }) {
  const [sendAmount, setSendAmount] = useState("");
  const [recipient, setRecipient] = useState("");

  const setValue = (setter) => (evt) => setter(evt.target.value);

  async function transfer(evt) {
    evt.preventDefault();

    // "чистая" транзакция
    const transactionData = {
      sender: address,
      recipient,
      amount: parseInt(sendAmount),
    };

    // сериализация и хэширование
    const message = JSON.stringify(transactionData);
    const msgHash = keccak256(utf8ToBytes(message));

    // подпись приватным ключом
    const signature = secp.secp256k1.sign(msgHash, privateKey);

    // транзакция + подпись
    const transaction = {
      ...transactionData,
      hexSign: signature.toCompactHex(),
    };

    console.log("trx ", transaction);

    try {
      const {
        data: { balance },
      } = await server.post(`send`, transaction);
      setBalance(balance);
    } catch (ex) {
      alert(ex.response.data.message);
    }
  }

  return (
    <form className="container transfer" onSubmit={transfer}>
      <h1>Send Transaction</h1>

      <label>
        Send Amount
        <input
          placeholder="1, 2, 3..."
          value={sendAmount}
          onChange={setValue(setSendAmount)}
        ></input>
      </label>

      <label>
        Recipient
        <input
          placeholder="Type an address, for example: 0x2"
          value={recipient}
          onChange={setValue(setRecipient)}
        ></input>
      </label>

      <input type="submit" className="button" value="Transfer" />
    </form>
  );
}

export default Transfer;
