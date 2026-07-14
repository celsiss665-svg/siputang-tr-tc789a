// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CatatanUtang {
    struct Utang {
        address peminjam;
        address pemberiPinjaman;
        uint256 jumlah;
        string keterangan;
        bool lunas;
    }

    uint256 public jumlahUtang;
    mapping(uint256 => Utang) public daftarUtang;

    event UtangDicatat(uint256 indexed id, address indexed peminjam, address indexed pemberiPinjaman, uint256 jumlah);
    event UtangDilunasi(uint256 indexed id);

    function catatUtang(address _peminjam, uint256 _jumlah, string memory _keterangan) public returns (uint256) {
        require(_jumlah > 0, "Jumlah harus lebih dari 0");
        uint256 id = jumlahUtang;
        daftarUtang[id] = Utang(_peminjam, msg.sender, _jumlah, _keterangan, false);
        jumlahUtang++;
        emit UtangDicatat(id, _peminjam, msg.sender, _jumlah);
        return id;
    }

    function bayarLunas(uint256 _id) public {
        Utang storage u = daftarUtang[_id];
        require(msg.sender == u.peminjam, "Hanya peminjam yang boleh melunasi");
        require(!u.lunas, "Sudah lunas sebelumnya");
        u.lunas = true;
        emit UtangDilunasi(_id);
    }

    function cekUtang(uint256 _id) public view returns (address, address, uint256, string memory, bool) {
        Utang memory u = daftarUtang[_id];
        return (u.peminjam, u.pemberiPinjaman, u.jumlah, u.keterangan, u.lunas);
    }
}
