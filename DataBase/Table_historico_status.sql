USE [colaboradores_db]
GO

/****** Object:  Table [dbo].[historico_status]    Script Date: 12/01/2026 12:04:05 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[historico_status](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[colaborador_id] [int] NOT NULL,
	[acao] [varchar](50) NOT NULL,
	[data_acao] [datetime] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[historico_status] ADD  DEFAULT (getdate()) FOR [data_acao]
GO

ALTER TABLE [dbo].[historico_status]  WITH CHECK ADD FOREIGN KEY([colaborador_id])
REFERENCES [dbo].[colaboradores] ([id])
GO

