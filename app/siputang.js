const { ethers } = require("ethers");
const readline = require("readline");
const abi = require("../abi.json");

const RPC_URL = "http://127.0.0.1:8545";
const CONTRACT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

const PK_PEMBERI = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const PK_PEMINJAM = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";

const provider = new ethers.JsonRpcProvider(RPC_URL);

async function catatUtangBaru(alamatPeminjam, jumlah, keterangan) {
  const wallet = new ethers.Wallet(PK_PEMBERI, provider);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
  console.log("Mengirim transaksi: mencatat utang baru...");
  const tx = await contract.catatUtang(alamatPeminjam, jumlah, keterangan);
  const receipt = await tx.wait();
  console.log("✅ Utang tercatat! Tx hash:", receipt.hash);
  console.log("   Gas terpakai:", receipt.gasUsed.toString());
}

async function lunasiUtang(id) {
  const wallet = new ethers.Wallet(PK_PEMINJAM, provider);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
  console.log(`Mengirim transaksi: melunasi utang ID ${id}...`);
  const tx = await contract.bayarLunas(id);
  const receipt = await tx.wait();
  console.log("✅ Utang dilunasi! Tx hash:", receipt.hash);
  console.log("   Gas terpakai:", receipt.gasUsed.toString());
}

async function cekStatusUtang(id) {
  const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);
  const [peminjam, pemberi, jumlah, keterangan, lunas] = await contract.cekUtang(id);
  console.log(`\n--- Detail Utang #${id} ---`);
  console.log("Peminjam        :", peminjam);
  console.log("Pemberi Pinjaman:", pemberi);
  console.log("Jumlah          : Rp", jumlah.toString());
  console.log("Keterangan      :", keterangan);
  console.log("Status          :", lunas ? "LUNAS ✅" : "BELUM LUNAS ❌");
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function tampilkanMenu() {
  console.log(`
========== SIPUTANG ==========
1. Catat Utang Baru (write)
2. Lunasi Utang (write)
3. Cek Status Utang (read)
4. Keluar
===============================`);
  rl.question("Pilih menu: ", async (pilihan) => {
    if (pilihan === "1") {
      rl.question("Alamat peminjam: ", (peminjam) => {
        rl.question("Jumlah (Rp): ", (jumlah) => {
          rl.question("Keterangan: ", async (ket) => {
            await catatUtangBaru(peminjam, jumlah, ket);
            tampilkanMenu();
          });
        });
      });
    } else if (pilihan === "2") {
      rl.question("ID utang yang dilunasi: ", async (id) => {
        await lunasiUtang(id);
        tampilkanMenu();
      });
    } else if (pilihan === "3") {
      rl.question("ID utang yang dicek: ", async (id) => {
        await cekStatusUtang(id);
        tampilkanMenu();
      });
    } else {
      rl.close();
    }
  });
}

tampilkanMenu();
