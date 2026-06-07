async function cekLogin(){

    const response =
    await fetch("/cek-login");

    const result =
    await response.json();

    if(!result.login){

        window.location.href =
        "/login.html";

    }

}

cekLogin();

async function loadData(){

    const response =
    await fetch("/pendaftar");

    const data =
    await response.json();

    document.getElementById(
    "totalPendaftar"
    ).innerText = data.length;

    document.getElementById(
    "totalDiterima"
    ).innerText =
    data.filter(
    item => item.status === "Diterima"
    ).length;

    document.getElementById(
    "totalDitolak"
    ).innerText =
    data.filter(
    item => item.status === "Ditolak"
    ).length;

    let html = "";

    data.forEach(item => {

        html += `
        <tr>

            <td>${item.id}</td>

            <td>${item.nama}</td>

            <td>${item.kelas}</td>

            <td>${item.jurusan}</td>

            <td>${item.status}</td>

            <td>

                <button onclick="terima(${item.id})">
                    Terima
                </button>

                <button onclick="tolak(${item.id})">
                    Tolak
                </button>

                <button onclick="hapus(${item.id})">
                    Hapus
                </button>

                <button onclick="downloadPDF(${item.id})">
                    PDF
                </button>

            </td>

        </tr>
        `;

    });

    document.querySelector(
        "#tabelPendaftar tbody"
    ).innerHTML = html;

}

async function terima(id){

    await fetch(
        "/terima/" + id,
        {
            method:"PUT"
        }
    );

    loadData();

}

async function tolak(id){

    await fetch(
        "/tolak/" + id,
        {
            method:"PUT"
        }
    );

    loadData();

}

async function hapus(id){

    if(!confirm("Yakin hapus?"))
    return;

    await fetch(
        "/hapus/" + id,
        {
            method:"DELETE"
        }
    );

    loadData();

}

loadData();

async function logoutAdmin(){

    await fetch("/logout");

    window.location.href =
    "/login.html";

}

function downloadPDF(id){

    window.open(
        "/pdf/" + id,
        "_blank"
    );

}

