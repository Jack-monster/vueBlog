---
title: 项目介绍
premalink: /projects/laf/
createTime: 2026/12/11 10:35:01
permalink: /projects/shzuqzyg/
---

# LostAndFoundSystem 失物招领系统

## 项目概述
基于`Java 21` `SpringBoot 4` 框架构建的校园失物招领后端程序，由`MySQL 8.0` 以及 `Redis 7.0`提供数据库和缓存服务。
同时配套了使用`Spring AI Agent`开发框架搭建起来的AI助手，其使用`Function Calling`与后端的业务接口进行对接，通过Spring AI官方提供的`RedisMemoryRepository`实现类作为记忆存储，赋予其通过自然语言帮助用户查询、修改、发布失物或招领信息的能力。
在实现了Agent基础业务功能的基础上，还通过自定义的`TraceAdvisor`封装了截取流式数据，异步落库的审计功能。
总的来看，本项目在保证基础的失物招领业务可用的情况下，优化了图片上传接口的存储逻辑同时探索了`Spring AI`框架如何接入传统单机Java后端系统。