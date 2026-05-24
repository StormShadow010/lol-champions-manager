import { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Tag,
} from "antd";
import "antd/dist/reset.css";

const API = "http://127.0.0.1:8000/api/campeones/";

const rolColor = {
  Tirador: "blue",
  Mago: "purple",
  Asesino: "red",
  Tanque: "green",
  Soporte: "gold",
  Luchador: "orange",
};

const rolesDisponibles = [
  "Todos",
  "Tirador",
  "Mago",
  "Asesino",
  "Tanque",
  "Soporte",
  "Luchador",
];

function Particulas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particulas = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - 0.5) * 0.5,
      dy: (Math.random() - 0.5) * 0.5,
      alpha: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? "#c89b3c" : "#7b68ee",
    }));

    let animId;
    const animar = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particulas.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animar);
    };
    animar();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}

export default function App() {
  const [campeones, setCampeones] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [rolSeleccionado, setRolSeleccionado] = useState("Todos");
  const [form] = Form.useForm();

  const cargarCampeones = () =>
    axios.get(API).then((res) => setCampeones(res.data));
  useEffect(() => {
    cargarCampeones();
  }, []);

  const campeonsFiltrados = campeones.filter((c) => {
    const coincideTexto =
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.rol.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.region.toLowerCase().includes(busqueda.toLowerCase());
    const coincideRol =
      rolSeleccionado === "Todos" || c.rol === rolSeleccionado;
    return coincideTexto && coincideRol;
  });

  // Stats
  const totalCampeones = campeones.length;
  const rolMasComun = campeones.length
    ? Object.entries(
        campeones.reduce((acc, c) => {
          acc[c.rol] = (acc[c.rol] || 0) + 1;
          return acc;
        }, {}),
      ).sort((a, b) => b[1] - a[1])[0]?.[0]
    : "-";
  const masDificil = campeones.length
    ? campeones.reduce((a, b) => (a.dificultad > b.dificultad ? a : b)).nombre
    : "-";
  const difPromedio = campeones.length
    ? (
        campeones.reduce((a, b) => a + b.dificultad, 0) / campeones.length
      ).toFixed(1)
    : 0;

  const abrirCrear = () => {
    form.resetFields();
    setEditandoId(null);
    setModalAbierto(true);
  };
  const abrirEditar = (c) => {
    form.setFieldsValue(c);
    setEditandoId(c.id);
    setModalAbierto(true);
  };
  const handleGuardar = () => {
    form.validateFields().then((valores) => {
      const peticion = editandoId
        ? axios.put(`${API}${editandoId}/`, valores)
        : axios.post(API, valores);
      peticion.then(() => {
        cargarCampeones();
        setModalAbierto(false);
      });
    });
  };
  const handleEliminar = (id) =>
    axios.delete(`${API}${id}/`).then(cargarCampeones);

  const columnas = [
    {
      title: "Nombre",
      dataIndex: "nombre",
      key: "nombre",
      width: 130,
      render: (t) => <span className="font-bold text-yellow-400">{t}</span>,
    },
    {
      title: "Rol",
      dataIndex: "rol",
      key: "rol",
      width: 100,
      render: (rol) => <Tag color={rolColor[rol] || "default"}>{rol}</Tag>,
    },
    { title: "Región", dataIndex: "region", key: "region", width: 120 },
    {
      title: "Dificultad",
      dataIndex: "dificultad",
      key: "dificultad",
      width: 140,
      sorter: (a, b) => a.dificultad - b.dificultad,
      render: (val) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-yellow-400"
              style={{ width: `${val * 10}%` }}
            />
          </div>
          <span>{val}/10</span>
        </div>
      ),
    },
    {
      title: "Descripción",
      dataIndex: "descripcion",
      key: "descripcion",
      ellipsis: true,
    },
    {
      title: "Acciones",
      key: "acciones",
      width: 160,
      render: (_, record) => (
        <div className="flex gap-1">
          <Button
            type="primary"
            size="small"
            onClick={() => abrirEditar(record)}
          >
            ✏️ Editar
          </Button>
          <Popconfirm
            title="¿Eliminar este campeón?"
            onConfirm={() => handleEliminar(record.id)}
            okText="Sí"
            cancelText="No"
          >
            <Button danger size="small">
              🗑️
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div
      className="min-h-screen bg-[#0f0f23] text-white"
      style={{ position: "relative" }}
    >
      <Particulas />
      <div
        className="max-w-6xl mx-auto p-8"
        style={{ position: "relative", zIndex: 1 }}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-yellow-400">
            ⚔️ Campeones de League of Legends
          </h1>
          <Button type="primary" size="large" onClick={abrirCrear}>
            ➕ Nuevo Campeón
          </Button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Campeones", value: totalCampeones, icon: "🏆" },
            { label: "Rol más común", value: rolMasComun, icon: "⚡" },
            { label: "Más difícil", value: masDificil, icon: "💀" },
            {
              label: "Dificultad promedio",
              value: `${difPromedio}/10`,
              icon: "📊",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#1a1a2e] border border-yellow-400/20 rounded-xl p-4 text-center"
            >
              <div className="text-3xl mb-1">{stat.icon}</div>
              <div className="text-yellow-400 font-bold text-xl">
                {stat.value}
              </div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* FILTROS */}
        <div className="flex flex-col gap-4 mb-4">
          <Input
            placeholder="🔍 Buscar por nombre, rol o región..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            size="large"
            allowClear
          />
          <div className="flex gap-2 flex-wrap">
            {rolesDisponibles.map((rol) => (
              <button
                key={rol}
                onClick={() => setRolSeleccionado(rol)}
                className={`px-4 py-1 rounded-full border text-sm font-semibold transition-all cursor-pointer ${
                  rolSeleccionado === rol
                    ? "bg-yellow-400 text-black border-yellow-400"
                    : "bg-transparent text-gray-300 border-gray-600 hover:border-yellow-400"
                }`}
              >
                {rol}
              </button>
            ))}
          </div>
        </div>

        {/* TABLA */}
        <Table
          dataSource={campeonsFiltrados}
          columns={columnas}
          rowKey="id"
          style={{ background: "#1a1a2e" }}
        />

        {/* MODAL */}
        <Modal
          title={editandoId ? "✏️ Editar Campeón" : "➕ Nuevo Campeón"}
          open={modalAbierto}
          onOk={handleGuardar}
          onCancel={() => setModalAbierto(false)}
          okText={editandoId ? "Actualizar" : "Crear"}
          cancelText="Cancelar"
        >
          <Form form={form} layout="vertical" className="mt-4">
            <Form.Item
              name="nombre"
              label="Nombre"
              rules={[{ required: true, message: "El nombre es obligatorio" }]}
            >
              <Input placeholder="Ej: Jinx" />
            </Form.Item>
            <Form.Item
              name="rol"
              label="Rol"
              rules={[{ required: true, message: "El rol es obligatorio" }]}
            >
              <Input placeholder="Ej: Tirador, Mago, Asesino..." />
            </Form.Item>
            <Form.Item
              name="region"
              label="Región"
              rules={[{ required: true, message: "La región es obligatoria" }]}
            >
              <Input placeholder="Ej: Zaun, Demacia, Noxus..." />
            </Form.Item>
            <Form.Item
              name="dificultad"
              label="Dificultad (1-10)"
              rules={[
                { required: true, message: "La dificultad es obligatoria" },
              ]}
            >
              <InputNumber min={1} max={10} className="w-full" />
            </Form.Item>
            <Form.Item
              name="descripcion"
              label="Descripción"
              rules={[
                { required: true, message: "La descripción es obligatoria" },
              ]}
            >
              <Input.TextArea rows={3} placeholder="Describe al campeón..." />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}
