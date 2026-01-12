USE [colaboradores_db]
GO

/****** Object:  Table [dbo].[colaboradores]    Script Date: 12/01/2026 12:03:20 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[colaboradores](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[nome] [varchar](100) NOT NULL,
	[re] [varchar](20) NOT NULL,
	[empresa] [varchar](100) NOT NULL,
	[cargo] [varchar](50) NOT NULL,
	[salario_atual] [decimal](10, 2) NOT NULL,
	[salario_anterior] [decimal](10, 2) NULL,
	[status] [varchar](10) NOT NULL,
	[data_desativacao] [date] NULL,
	[data_cadastro] [date] NULL,
PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[colaboradores] ADD  CONSTRAINT [df_colaboradores_data_cadastro]  DEFAULT (getdate()) FOR [data_cadastro]
GO

ALTER TABLE [dbo].[colaboradores]  WITH CHECK ADD  CONSTRAINT [chk_status] CHECK  (([status]='Inativo' OR [status]='Ativo'))
GO

ALTER TABLE [dbo].[colaboradores] CHECK CONSTRAINT [chk_status]
GO

