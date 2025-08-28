-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 18-07-2024 a las 04:29:22
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `proyecto_multimedia`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `artista`
--

CREATE TABLE `artista` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `artista`
--

INSERT INTO `artista` (`id`, `nombre`, `estado`) VALUES
(1, 'Adalberto Santiago', 1),
(2, 'La sonora dinamita', 1),
(3, 'Wayne Gorbea\r\n', 1),
(4, 'Soda Stereo', 1),
(5, 'Fito Paez', 1),
(10, 'Enrique Iglesias', 1),
(11, 'Zionn Lenox', 1),
(13, 'Manuel Turizo', 1),
(14, 'Soraya', 1),
(15, 'Silvestre Dangond', 1),
(16, 'Bruce Springsteen', 1),
(17, 'Diego Torres', 1),
(18, 'Maroon 5', 1),
(19, 'Queen ', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `banner`
--

CREATE TABLE `banner` (
  `id` int(11) NOT NULL,
  `posicion` int(11) NOT NULL,
  `nombre_banner` varchar(50) DEFAULT NULL,
  `nombre_archivo` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categoria`
--

CREATE TABLE `categoria` (
  `id` int(11) NOT NULL,
  `nombre` varchar(15) NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categoria`
--

INSERT INTO `categoria` (`id`, `nombre`, `estado`) VALUES
(1, 'Pop', 1),
(2, 'Rock', 1),
(3, 'Hip-hop/Rap', 1),
(4, 'Indie', 1),
(5, 'Electrónica', 1),
(6, 'R&B/Soul', 1),
(7, 'Reggae', 1),
(8, 'Jazz', 1),
(9, 'Blues', 1),
(10, 'Folk', 1),
(11, 'Country', 1),
(12, 'Metal', 1),
(13, 'Punk', 1),
(14, 'Dance/Electróni', 1),
(15, 'Alternativa', 1),
(16, 'Clásica', 1),
(17, 'Latina', 1),
(18, 'Instrumental', 1),
(19, 'Ambiental', 1),
(20, 'Experimental', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `contenido_multimedia`
--

CREATE TABLE `contenido_multimedia` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `archivo` varchar(100) NOT NULL,
  `categoria_fk` int(11) DEFAULT NULL,
  `artista_fk` int(11) DEFAULT NULL,
  `tipo_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `contenido_multimedia`
--

INSERT INTO `contenido_multimedia` (`id`, `nombre`, `archivo`, `categoria_fk`, `artista_fk`, `tipo_fk`) VALUES
(6, 'Experiencia Religiosa', 'archivo-o2chx0aitp.mp3', 1, 10, 1),
(7, 'La Noche Mas Linda.mp3', 'archivo-fi6nei5Ctx.mp3', 17, 1, 1),
(10, 'De Repente', 'archivo-UvMl10aRFv.mp3', 1, 14, 1),
(11, 'Bruce Springsteen - Dancing In the Dark (Official Video).mp3', 'archivo-jFK6XPXWTr.mp3', 2, 16, 1),
(12, 'Diego Torres - Sueños.mp3', 'archivo-oMHNkdOAPV.mp3', 1, 17, 1),
(13, 'Diego Torres, Natiruts - Para Sentirme Libre ft. Rayko B..mp3', 'archivo-WVpw6zyVa1.mp3', 1, 17, 1),
(14, 'Maroon 5 - Sugar.mp3', 'archivo-eAg3Mse4nH.mp3', 1, 18, 1),
(15, 'Queen - Killer Queen.mp3', 'archivo-MloAyjEOpl.mp3', 2, 19, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresa`
--

CREATE TABLE `empresa` (
  `id` int(11) NOT NULL,
  `nit` varchar(20) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `direccion` varchar(50) NOT NULL,
  `correo` varchar(50) DEFAULT NULL,
  `fecha_aniversario` date DEFAULT NULL,
  `usuario_fk` int(11) DEFAULT NULL,
  `sector_empresarial_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `empresa`
--

INSERT INTO `empresa` (`id`, `nit`, `nombre`, `telefono`, `direccion`, `correo`, `fecha_aniversario`, `usuario_fk`, `sector_empresarial_fk`) VALUES
(1, '123456789', 'Empresa A', '1234567890', 'Calle 123, Ciudad A', NULL, '2023-05-15', NULL, NULL),
(2, '987654321', 'Empresa B', '0987654321', 'Avenida B, Ciudad B', NULL, '2023-06-20', NULL, NULL),
(3, '567890123', 'Empresa C', '5678901234', 'Carrera C, Ciudad C', NULL, '2023-07-25', NULL, NULL),
(4, '246813579', 'Empresa D', '2468135790', 'Diagonal D, Ciudad D', NULL, NULL, NULL, NULL),
(5, '135792468', 'Empresa E', NULL, 'Eje E, Ciudad E', NULL, '2023-08-30', NULL, NULL),
(6, '314159265', 'Empresa F', '3141592653', 'Federico F, Ciudad F', NULL, '2023-09-05', NULL, NULL),
(7, '112233445', 'Empresa G', NULL, 'Giraldo G, Ciudad G', NULL, NULL, NULL, NULL),
(8, '998877665', 'Empresa H', '9988776655', 'Herrera H, Ciudad H', NULL, '2023-10-10', NULL, NULL),
(9, '556677889', 'Empresa I', '5566778899', 'Iglesia I, Ciudad I', NULL, '2023-11-15', NULL, NULL),
(10, '778899001', 'Empresa J', NULL, 'Julieta J, Ciudad J', NULL, '2023-12-20', NULL, NULL),
(11, '1101011', 'Empresa X', '34744755', 'TV 5 # 20 - 50', 'juan@correo.com', NULL, 4, 17),
(12, '15445855', 'Placita', '3154444444', 'Carrera 40 # 50 - 5', 'jei@correo.com', NULL, 5, 8),
(13, '545545758', 'Mi Empresa', '45454545', 'Tranversal 5 # 30 - 68', 'carlos@correo.com', NULL, 6, 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `enlace`
--

CREATE TABLE `enlace` (
  `id` int(11) NOT NULL,
  `nombre_enlace` varchar(255) DEFAULT NULL,
  `paquete_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Volcado de datos para la tabla `enlace`
--

INSERT INTO `enlace` (`id`, `nombre_enlace`, `paquete_id`) VALUES
(1, 'sucursal1', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `etiqueta`
--

CREATE TABLE `etiqueta` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `etiqueta`
--

INSERT INTO `etiqueta` (`id`, `nombre`) VALUES
(1, 'Prueba gratuita'),
(2, 'Lo más vendido'),
(3, 'Oferta especial'),
(4, 'Descuento exclusivo'),
(5, 'Nuevo'),
(6, 'Popular'),
(7, 'Destacado'),
(8, 'Edición limitada'),
(9, 'Últimas unidades'),
(10, 'Producto destacado'),
(11, 'Recomendado'),
(12, 'Exclusivo en línea'),
(13, 'Envío gratis'),
(14, 'Bestseller'),
(15, 'Oferta relámpago'),
(16, 'Producto del mes'),
(17, 'Compra ahora'),
(18, 'Promoción única'),
(19, 'Rebaja de temporada'),
(20, '¡No te lo pierdas!');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `lista_contenido`
--

CREATE TABLE `lista_contenido` (
  `id` int(11) NOT NULL,
  `orden` int(11) DEFAULT NULL,
  `lista_reproduccion_fk` int(11) DEFAULT NULL,
  `contenido_multimedia_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `lista_contenido`
--

INSERT INTO `lista_contenido` (`id`, `orden`, `lista_reproduccion_fk`, `contenido_multimedia_fk`) VALUES
(7, 1, 2, 6),
(9, 2, 2, 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `lista_reproduccion`
--

CREATE TABLE `lista_reproduccion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `usuario_fk` int(11) DEFAULT NULL,
  `descripcion` varchar(300) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `lista_reproduccion`
--

INSERT INTO `lista_reproduccion` (`id`, `nombre`, `usuario_fk`, `descripcion`) VALUES
(1, 'Música Tropical', 1, 'Recopilación de los temas tropicales más destacados (salsa, merengue, bachta)'),
(2, 'Pop 90\'s', 1, 'Los mejores éxitos del pop de la década de los 90\'s'),
(3, 'Lo más Sonado', 1, 'Es los más sonado para negocios de ventas.'),
(4, 'Mi lista para las sedes', 6, '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `paquete`
--

CREATE TABLE `paquete` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `descripcion` text NOT NULL,
  `limite_canciones` int(11) DEFAULT NULL,
  `limite_promociones` int(11) DEFAULT NULL,
  `limite_jingles` int(11) DEFAULT NULL,
  `numero_enlaces` int(11) DEFAULT NULL,
  `precio_paquete` int(11) DEFAULT NULL,
  `paquete_cancion` int(11) DEFAULT NULL,
  `precio_cancion` int(11) DEFAULT NULL,
  `precio_jingle` int(11) DEFAULT NULL,
  `precio_promo` int(11) DEFAULT NULL,
  `etiqueta_fk` int(11) DEFAULT NULL,
  `dias_vigencia` int(11) DEFAULT NULL,
  `usuario_fk` int(11) NOT NULL,
  `fecha_inicio` datetime DEFAULT NULL,
  `fecha_fin` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Volcado de datos para la tabla `paquete`
--

INSERT INTO `paquete` (`id`, `nombre`, `descripcion`, `limite_canciones`, `limite_promociones`, `limite_jingles`, `numero_enlaces`, `precio_paquete`, `paquete_cancion`, `precio_cancion`, `precio_jingle`, `precio_promo`, `etiqueta_fk`, `dias_vigencia`, `usuario_fk`, `fecha_inicio`, `fecha_fin`) VALUES
(1, 'Paquete 50 canciones', 'Paquete prueba', 50, 2, 2, 1, 500000, 100, 10000, 20000, 20000, 3, NULL, 3, '2024-07-17 00:00:00', '2024-08-17 00:00:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `respuesta`
--

CREATE TABLE `respuesta` (
  `id` int(11) NOT NULL,
  `mensaje` text NOT NULL,
  `archivo` varchar(100) NOT NULL,
  `fecha` datetime NOT NULL,
  `usuario_fk` int(11) NOT NULL,
  `solicitud_fk` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `respuesta`
--

INSERT INTO `respuesta` (`id`, `mensaje`, `archivo`, `fecha`, `usuario_fk`, `solicitud_fk`) VALUES
(1, 'Este es su jingle, reviselo por favor', 'archivo-QvJ8IRAAaO.mp3', '2024-07-17 19:31:58', 1, 2),
(2, 'Escucha el siguiente audio y cuéntame si estás de acuerdo con la promoción', 'archivo-s1gOIR9x5d.m4a', '2024-07-17 20:57:52', 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sector_empresarial`
--

CREATE TABLE `sector_empresarial` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `sector_empresarial`
--

INSERT INTO `sector_empresarial` (`id`, `nombre`) VALUES
(1, 'Tecnología de la información'),
(2, 'Servicios financieros'),
(3, 'Salud y atención médica'),
(4, 'Educación'),
(5, 'Bienes raíces y construcción'),
(6, 'Manufactura'),
(7, 'Agricultura y agroindustria'),
(8, 'Alimentos y bebidas'),
(9, 'Energía y recursos naturales'),
(10, 'Transporte y logística'),
(11, 'Comercio minorista y ventas al por menor'),
(12, 'Medios de comunicación y entretenimiento'),
(13, 'Turismo y hospitalidad'),
(14, 'Servicios profesionales'),
(15, 'Telecomunicaciones'),
(16, 'Biotecnología y farmacéutica'),
(17, 'Automotriz'),
(18, 'Moda y textil'),
(19, 'Medio ambiente y sostenibilidad'),
(20, 'Servicios públicos');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `solicitud`
--

CREATE TABLE `solicitud` (
  `id` int(11) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `tipo_fk` int(11) NOT NULL,
  `tipo_voz` varchar(40) DEFAULT NULL,
  `intencion` text DEFAULT NULL,
  `fecha_inicio` datetime DEFAULT NULL,
  `fecha_finalizacion` datetime DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'pendiente',
  `usuario_fk` int(11) DEFAULT NULL,
  `paquete_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `solicitud`
--

INSERT INTO `solicitud` (`id`, `descripcion`, `tipo_fk`, `tipo_voz`, `intencion`, `fecha_inicio`, `fecha_finalizacion`, `estado`, `usuario_fk`, `paquete_fk`) VALUES
(1, 'Quiero una promoción para domicilios', 3, 'femenina', NULL, '2024-07-17 19:12:11', '2024-08-01 19:12:11', 'para aprobar', 1, 1),
(2, 'Jingle de ejemplo', 2, 'femenina', NULL, '2024-07-17 19:24:03', '2024-08-01 19:24:03', 'aprobado', 3, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `solicitud_respuesta`
--

CREATE TABLE `solicitud_respuesta` (
  `id` int(11) NOT NULL,
  `solicitud_fk` int(11) DEFAULT NULL,
  `respuesta_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipo`
--

CREATE TABLE `tipo` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `tipo`
--

INSERT INTO `tipo` (`id`, `nombre`, `estado`) VALUES
(1, 'cancion', 1),
(2, 'jingle', 1),
(3, 'promocion', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `apellido` varchar(50) NOT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `correo` varchar(50) NOT NULL,
  `foto` varchar(50) DEFAULT NULL,
  `administrador_asignado` int(11) DEFAULT NULL,
  `clave` varchar(100) NOT NULL,
  `rol` varchar(20) NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1,
  `primer_cambio_clave` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id`, `nombre`, `apellido`, `telefono`, `correo`, `foto`, `administrador_asignado`, `clave`, `rol`, `estado`, `primer_cambio_clave`) VALUES
(1, 'Echo', 'Nexus', '3117512878', 'admin@gmail.com', NULL, 1, '$2a$12$oeJ5FATLUb1Fep.uKw2A7uGrh/Xtvvw9GFI4RKdVMo3qeWPB/bFEG', 'superadministrador', 1, 1),
(2, 'Andres', 'Quevedo', NULL, 'andresfe118@hotmail.com', NULL, NULL, '$2b$08$1/ZODmUHndUvPurJA2HNN.AxBaqDDYjqu/3AjVNCwTu71i9t6TkB.', 'Cliente', 1, 0),
(3, 'Jennifer', 'Fajardo', '3117512878', 'jfajardomd@gmail.com', NULL, NULL, '$2b$08$5no5xdHJxSYoEcYmsMZ2gu6IZa2qxMVatpahf/pdMOSxhRZx03efy', 'Cliente', 1, 0),
(4, 'Juan ', 'Lopez', '3183636693', 'juan@correo.com', NULL, NULL, '$2b$08$W4fHjHF/KNU4nPcaYbrifOtk8FWEYEKNLKjU/KQm9EnwuWV0vAYJK', 'Cliente', 1, 0),
(5, 'Jeiber', 'Chaparro', '3173636693', 'jei@correo.com', NULL, NULL, '$2b$08$33DpRtDF/XqVLWIJOpDKa.kRMeUo4DLbHYD4pPwpysZKCLj6aEK3S', 'Cliente', 1, 0),
(6, 'Carlos', 'Perez', '3173636693', 'carlos@correo.com', NULL, NULL, '$2b$08$L9PJmwisIDQIdoL1mwNVXOy4v0drJKaQfHPct5h5Rtr90EjlztPwK', 'Cliente', 1, 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario_lista`
--

CREATE TABLE `usuario_lista` (
  `id` int(11) NOT NULL,
  `usuario_fk` int(11) DEFAULT NULL,
  `lista_reproduccion_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuario_lista`
--

INSERT INTO `usuario_lista` (`id`, `usuario_fk`, `lista_reproduccion_fk`) VALUES
(1, 1, 2),
(2, 1, 3),
(3, 1, 4),
(4, 1, 1),
(5, 1, 2),
(6, 1, 1),
(7, 1, 2),
(8, 1, 3),
(9, 6, 4);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario_paquete`
--

CREATE TABLE `usuario_paquete` (
  `id` int(11) NOT NULL,
  `fecha_inicio` datetime DEFAULT NULL,
  `fecha_finalizacion` datetime DEFAULT NULL,
  `usuario_fk` int(11) DEFAULT NULL,
  `paquete_fk` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `artista`
--
ALTER TABLE `artista`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `banner`
--
ALTER TABLE `banner`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `categoria`
--
ALTER TABLE `categoria`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `contenido_multimedia`
--
ALTER TABLE `contenido_multimedia`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tipo_fk_contenido_multimedia_fk` (`tipo_fk`),
  ADD KEY `artista_contenido_multimedia_fk` (`artista_fk`),
  ADD KEY `categoria_contenido_multimedia_fk` (`categoria_fk`);

--
-- Indices de la tabla `empresa`
--
ALTER TABLE `empresa`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sector_empresarial_empresa_fk` (`sector_empresarial_fk`),
  ADD KEY `usuario_empresa_fk` (`usuario_fk`);

--
-- Indices de la tabla `enlace`
--
ALTER TABLE `enlace`
  ADD PRIMARY KEY (`id`),
  ADD KEY `paquete_id` (`paquete_id`);

--
-- Indices de la tabla `etiqueta`
--
ALTER TABLE `etiqueta`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `lista_contenido`
--
ALTER TABLE `lista_contenido`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lista_reproduccion_pk_paquete_lista` (`lista_reproduccion_fk`),
  ADD KEY `lista_reproduccion_pk_lista_contenido_fk` (`contenido_multimedia_fk`);

--
-- Indices de la tabla `lista_reproduccion`
--
ALTER TABLE `lista_reproduccion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_pk_lista_reproduccion_fk` (`usuario_fk`);

--
-- Indices de la tabla `paquete`
--
ALTER TABLE `paquete`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `respuesta`
--
ALTER TABLE `respuesta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_respuesta` (`usuario_fk`),
  ADD KEY `solicitud_respuesta` (`solicitud_fk`);

--
-- Indices de la tabla `sector_empresarial`
--
ALTER TABLE `sector_empresarial`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `solicitud`
--
ALTER TABLE `solicitud`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_solicitud` (`usuario_fk`),
  ADD KEY `tipo_solicitud` (`tipo_fk`),
  ADD KEY `paquete_solicitud` (`paquete_fk`);

--
-- Indices de la tabla `solicitud_respuesta`
--
ALTER TABLE `solicitud_respuesta`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipo`
--
ALTER TABLE `tipo`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuario_lista`
--
ALTER TABLE `usuario_lista`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_pk_lista_fk` (`usuario_fk`),
  ADD KEY `lista_reproduccion_pk_usuario_lista_fk` (`lista_reproduccion_fk`);

--
-- Indices de la tabla `usuario_paquete`
--
ALTER TABLE `usuario_paquete`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_pk_usuario_paquete_fk` (`usuario_fk`),
  ADD KEY `paquete_pk_usuario_paquete_fk` (`paquete_fk`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `artista`
--
ALTER TABLE `artista`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `banner`
--
ALTER TABLE `banner`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `contenido_multimedia`
--
ALTER TABLE `contenido_multimedia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT de la tabla `empresa`
--
ALTER TABLE `empresa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `enlace`
--
ALTER TABLE `enlace`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `etiqueta`
--
ALTER TABLE `etiqueta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `lista_contenido`
--
ALTER TABLE `lista_contenido`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `lista_reproduccion`
--
ALTER TABLE `lista_reproduccion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `paquete`
--
ALTER TABLE `paquete`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `respuesta`
--
ALTER TABLE `respuesta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `sector_empresarial`
--
ALTER TABLE `sector_empresarial`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `solicitud`
--
ALTER TABLE `solicitud`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `solicitud_respuesta`
--
ALTER TABLE `solicitud_respuesta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tipo`
--
ALTER TABLE `tipo`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `usuario_lista`
--
ALTER TABLE `usuario_lista`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `usuario_paquete`
--
ALTER TABLE `usuario_paquete`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `contenido_multimedia`
--
ALTER TABLE `contenido_multimedia`
  ADD CONSTRAINT `artista_contenido_multimedia_fk` FOREIGN KEY (`artista_fk`) REFERENCES `artista` (`id`),
  ADD CONSTRAINT `categoria_contenido_multimedia_fk` FOREIGN KEY (`categoria_fk`) REFERENCES `categoria` (`id`),
  ADD CONSTRAINT `tipo_fk_contenido_multimedia_fk` FOREIGN KEY (`tipo_fk`) REFERENCES `tipo` (`id`);

--
-- Filtros para la tabla `empresa`
--
ALTER TABLE `empresa`
  ADD CONSTRAINT `sector_empresarial_empresa_fk` FOREIGN KEY (`sector_empresarial_fk`) REFERENCES `sector_empresarial` (`id`),
  ADD CONSTRAINT `usuario_empresa_fk` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);

--
-- Filtros para la tabla `enlace`
--
ALTER TABLE `enlace`
  ADD CONSTRAINT `enlace_ibfk_1` FOREIGN KEY (`paquete_id`) REFERENCES `paquete` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `lista_contenido`
--
ALTER TABLE `lista_contenido`
  ADD CONSTRAINT `lista_reproduccion_pk_lista_contenido_fk` FOREIGN KEY (`contenido_multimedia_fk`) REFERENCES `contenido_multimedia` (`id`),
  ADD CONSTRAINT `lista_reproduccion_pk_paquete_lista` FOREIGN KEY (`lista_reproduccion_fk`) REFERENCES `lista_reproduccion` (`id`);

--
-- Filtros para la tabla `lista_reproduccion`
--
ALTER TABLE `lista_reproduccion`
  ADD CONSTRAINT `usuario_pk_lista_reproduccion_fk` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);

--
-- Filtros para la tabla `respuesta`
--
ALTER TABLE `respuesta`
  ADD CONSTRAINT `solicitud_respuesta` FOREIGN KEY (`solicitud_fk`) REFERENCES `solicitud` (`id`),
  ADD CONSTRAINT `usuario_respuesta` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);

--
-- Filtros para la tabla `solicitud`
--
ALTER TABLE `solicitud`
  ADD CONSTRAINT `paquete_solicitud` FOREIGN KEY (`paquete_fk`) REFERENCES `paquete` (`id`),
  ADD CONSTRAINT `tipo_solicitud` FOREIGN KEY (`tipo_fk`) REFERENCES `tipo` (`id`),
  ADD CONSTRAINT `usuario_solicitud` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);

--
-- Filtros para la tabla `usuario_lista`
--
ALTER TABLE `usuario_lista`
  ADD CONSTRAINT `lista_reproduccion_pk_usuario_lista_fk` FOREIGN KEY (`lista_reproduccion_fk`) REFERENCES `lista_reproduccion` (`id`),
  ADD CONSTRAINT `usuario_pk_lista_fk` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);

--
-- Filtros para la tabla `usuario_paquete`
--
ALTER TABLE `usuario_paquete`
  ADD CONSTRAINT `paquete_pk_usuario_paquete_fk` FOREIGN KEY (`paquete_fk`) REFERENCES `paquete` (`id`),
  ADD CONSTRAINT `usuario_pk_usuario_paquete_fk` FOREIGN KEY (`usuario_fk`) REFERENCES `usuario` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
