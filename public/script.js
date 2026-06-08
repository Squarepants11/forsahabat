document
.getElementById("formPendaftaran")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const data = {

        nama: document.getElementById("nama").value,

        kelas: document.getElementById("kelas").value,

        jurusan: document.getElementById("jurusan").value,

        whatsapp: document.getElementById("whatsapp").value,

        alamat: document.getElementById("alamat").value,

        keahlian: document.getElementById("keahlian").value,

        alasan: document.getElementById("alasan").value

    };

    const response = await fetch("https://forsahabat-production.up.railway.app/daftar", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });

    const result = await response.json();

    alert(result.message);

    if(result.status === "success"){

        window.open(
            "/pdf/" + result.id,
            "_blank"
        );

        document
        .getElementById("formPendaftaran")
        .reset();

    }

    });
