import { randomBytes } from "crypto"

console.log("\n--------\nTieni al sicuro questa chiave nel .env")
console.log(randomBytes(32).toString("hex")+"\n--------\n\n")