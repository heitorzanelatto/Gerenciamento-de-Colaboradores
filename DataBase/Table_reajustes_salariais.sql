USE [colaboradores_db]
GO

/****** Object:  Table [dbo].[reajustes_salariais]    Script Date: 12/01/2026 12:04:26 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[reajustes_salariais](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[colaborador_id] [int] NOT NULL,
	[salario_anterior] [decimal](10, 2) NOT NULL,
	[salario_novo] [decimal](10, 2) NOT NULL,
	[data_reajuste] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[reajustes_salariais] ADD  DEFAULT (getdate()) FOR [data_reajuste]
GO

ALTER TABLE [dbo].[reajustes_salariais]  WITH CHECK ADD  CONSTRAINT [fk_colaborador] FOREIGN KEY([colaborador_id])
REFERENCES [dbo].[colaboradores] ([id])
GO

ALTER TABLE [dbo].[reajustes_salariais] CHECK CONSTRAINT [fk_colaborador]
GO

