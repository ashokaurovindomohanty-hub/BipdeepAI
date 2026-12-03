import { ethers } from "ethers";
// Listens for Receipt A, creates Receipt B, verifies all 3
export async function attest(id, contract) {
  console.log("Attesting bridge receipt B for", id);
  const tx = await contract.attestReceiptB(id);
  await tx.wait();
  console.log("Receipt B attested:", tx.hash);
  const verified = await contract.verify(id);
  console.log("Triple verified?", verified);
}
